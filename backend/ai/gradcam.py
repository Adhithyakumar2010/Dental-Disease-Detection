import torch
import torch.nn.functional as F
import numpy as np

class GradCAM:
    def __init__(self, model, target_layer=None):
        self.model = model
        self.target_layer = target_layer or getattr(model, "layer4", None) or getattr(model, "cbam4", None)
        self.gradients = None
        self.activations = None
        self.hooks = []
        self._register_hooks()

    def _register_hooks(self):
        if self.target_layer is None:
            raise ValueError("Target layer for Grad-CAM is missing or invalid.")

        def forward_hook(module, input, output):
            self.activations = output.detach()

        def backward_hook(module, grad_input, grad_output):
            self.gradients = grad_output[0].detach()

        self.hooks.append(self.target_layer.register_forward_hook(forward_hook))
        self.hooks.append(self.target_layer.register_full_backward_hook(backward_hook))

    def remove_hooks(self):
        for hook in self.hooks:
            hook.remove()
        self.hooks = []

    def generate_heatmap(self, input_tensor, target_class=None):
        """
        Generates a 2D Grad-CAM heatmap array normalized between [0, 1].
        """
        self.model.eval()
        # Enable gradient computation for Grad-CAM
        tensor_in = input_tensor.clone().detach().requires_grad_(True)

        outputs = self.model(tensor_in)

        if target_class is None:
            target_class = torch.argmax(outputs, dim=1).item()

        self.model.zero_grad()
        score = outputs[0, target_class]
        score.backward()

        if self.gradients is None or self.activations is None:
            raise RuntimeError("Failed to capture feature maps or gradients for Grad-CAM computation.")

        # Global average pooling of gradients across spatial dimensions
        weights = torch.mean(self.gradients, dim=(2, 3), keepdim=True)

        # Weighted combination of forward activation maps
        cam = torch.sum(weights * self.activations, dim=1, keepdim=True)
        cam = F.relu(cam)

        cam_np = cam.squeeze().cpu().numpy()

        # Normalize heatmap to range [0, 1]
        min_val, max_val = np.min(cam_np), np.max(cam_np)
        if max_val - min_val > 1e-8:
            cam_np = (cam_np - min_val) / (max_val - min_val)
        else:
            cam_np = np.zeros_like(cam_np)

        return cam_np
