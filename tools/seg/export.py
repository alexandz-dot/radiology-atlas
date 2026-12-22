"""TotalSegmentator 6 mm model (Dataset298) to ONNX with 16-bit weights.
Needs totalsegmentator, onnx and onnxconverter-common, and the weights already downloaded (TotalSegmentator --fastest).
Usage: python export.py <nnunet results folder> <out.onnx>"""
import glob, json, sys
import onnx, torch
from onnxconverter_common import float16
from nnunetv2.utilities.get_network_from_plans import get_network_from_plans
from nnunetv2.utilities.plans_handling.plans_handler import PlansManager

root, out = sys.argv[1:]
d = glob.glob(root + '/Dataset298*/nnUNet*')[0]
plans = PlansManager(json.load(open(d + '/plans.json')))
cfg = plans.get_configuration('3d_fullres')
heads = plans.get_label_manager(json.load(open(d + '/dataset.json'))).num_segmentation_heads
net = get_network_from_plans(cfg.network_arch_class_name, cfg.network_arch_init_kwargs, cfg.network_arch_init_kwargs_req_import, 1, heads, allow_init=True, deep_supervision=False)
weights = torch.load(d + '/fold_0/checkpoint_final.pth', map_location='cpu', weights_only=False)['network_weights']
net.load_state_dict({k.replace('_orig_mod.', ''): v for k, v in weights.items()})
torch.onnx.export(net.eval(), torch.zeros(1, 1, *cfg.patch_size), out, opset_version=17, dynamo=False, input_names=['x'], output_names=['y'])
onnx.save(float16.convert_float_to_float16(onnx.load(out), keep_io_types=True), out)
