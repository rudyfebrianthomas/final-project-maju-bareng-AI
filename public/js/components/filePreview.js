import {
  ATTACHMENT_TYPES,
  CHAT_COPY,
  FILE_PREVIEW_BADGES,
} from '../constants/chat.js';
import { getAttachmentType } from '../utils/attachment.js';

export function createFilePreviewController({
  fileInput,
  filePreview,
  previewImg,
  previewIcon,
  fileName,
  cancelFileBtn,
}) {
  function reset() {
    fileInput.value = '';
    previewImg.src = '';
    previewImg.style.display = 'none';
    previewIcon.style.display = 'none';
    fileName.textContent = '';
    filePreview.style.display = 'none';
  }

  function showIconPreview(label) {
    previewImg.style.display = 'none';
    previewIcon.textContent = label;
    previewIcon.style.display = 'inline-block';
    filePreview.style.display = 'flex';
  }

  function showImagePreview(file) {
    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      if (!fileInput.files.length) return;
      previewImg.src = event.target.result;
      previewImg.style.display = 'block';
      previewIcon.style.display = 'none';
      filePreview.style.display = 'flex';
    };
    fileReader.readAsDataURL(file);
  }

  function handleFileChange() {
    const file = fileInput.files[0];
    if (!file) return;

    fileName.textContent = file.name;

    switch (getAttachmentType(file)) {
      case ATTACHMENT_TYPES.image:
        showImagePreview(file);
        break;
      case ATTACHMENT_TYPES.pdf:
        showIconPreview(FILE_PREVIEW_BADGES.pdf);
        break;
      case ATTACHMENT_TYPES.audio:
        showIconPreview(FILE_PREVIEW_BADGES.audio);
        break;
      default:
        alert(CHAT_COPY.unsupportedFileAlert);
        reset();
    }
  }

  fileInput.addEventListener('change', handleFileChange);
  cancelFileBtn.addEventListener('click', reset);

  return { reset };
}
