import nibabel as nib,numpy as np,glob,os
def load_all():
    L=np.asarray(nib.load('vol/s1380_labels.nii.gz').dataobj).transpose(2,1,0)
    hu=np.asarray(nib.load('vol/s1380.nii.gz').dataobj).transpose(2,1,0)
    S={}
    for f in glob.glob('nodes/*/*.nii.gz'):
        n=os.path.basename(f)[:-7]
        a=np.asarray(nib.load(f).dataobj).transpose(2,1,0)>0
        if a.any(): S[n]=a
    return L,hu,S
