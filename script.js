const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const selectButton = document.getElementById('selectButton');
const convertButton = document.getElementById('convertButton');
const formatSelect = document.getElementById('formatSelect');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const statusText = document.getElementById('statusText');
const previewCard = document.getElementById('previewCard');
const previewImage = document.getElementById('previewImage');
const previewInfo = document.getElementById('previewInfo');
const downloadSection = document.getElementById('downloadSection');
const downloadLink = document.getElementById('downloadLink');
const downloadFormat = document.getElementById('downloadFormat');

let selectedFile = null;
let downloadUrl = null;

const MB = 1024 * 1024;
const supportedTypes = ['image/webp', 'image/jpeg'];

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < MB) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / MB).toFixed(2) + ' MB';
}

function resetSelection() {
  selectedFile = null;
  fileName.textContent = 'No file selected';
  fileSize.textContent = '—';
  statusText.textContent = 'Waiting for image';
  convertButton.disabled = true;
  previewCard.style.display = 'none';
  downloadSection.style.display = 'none';
  if (downloadUrl) {
    URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
  }
}

function updateDownloadText() {
  downloadFormat.textContent = formatSelect.value === 'image/png' ? 'PNG' : 'JPG';
}

function showMessage(message, type = 'muted') {
  statusText.textContent = message;
  statusText.style.color = type === 'danger' ? '#ff7d7d' : type === 'success' ? '#3dd598' : 'var(--muted)';
}

function handleFile(file) {
  if (!supportedTypes.includes(file.type)) {
    showMessage('Unsupported format. Use webp, jpg, or jpeg.', 'danger');
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = formatBytes(file.size);
  statusText.textContent = 'Ready to convert';
  statusText.style.color = 'var(--success)';
  convertButton.disabled = false;
  previewCard.style.display = 'grid';

  const reader = new FileReader();
  reader.onload = () => {
    previewImage.src = reader.result;
    previewInfo.textContent = `Source: ${file.type.toUpperCase()} · ${formatBytes(file.size)}`;
  };
  reader.readAsDataURL(file);
}

function performConversion() {
  if (!selectedFile) return;
  showMessage('Converting image...', 'muted');
  convertButton.disabled = true;
  const outputType = formatSelect.value;
  const fileNameParts = selectedFile.name.split('.');
  fileNameParts.pop();
  const baseName = fileNameParts.join('.') || 'converted-image';
  const extension = outputType === 'image/png' ? 'png' : 'jpg';

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) {
        showMessage('Conversion failed. Try another image.', 'danger');
        convertButton.disabled = false;
        return;
      }
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
      downloadUrl = URL.createObjectURL(blob);
      downloadLink.href = downloadUrl;
      downloadLink.download = `${baseName}.${extension}`;
      downloadSection.style.display = 'block';
      showMessage('Image converted successfully!', 'success');
      convertButton.disabled = false;
    }, outputType, 0.92);
  };
  img.onerror = () => {
    showMessage('Cannot load image for conversion.', 'danger');
    convertButton.disabled = false;
  };
  img.src = URL.createObjectURL(selectedFile);
}

selectButton.addEventListener('click', () => fileInput.click());
formatSelect.addEventListener('change', updateDownloadText);
convertButton.addEventListener('click', performConversion);

dropzone.addEventListener('dragenter', (event) => {
  event.preventDefault();
  dropzone.classList.add('hovered');
});

dropzone.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropzone.classList.add('hovered');
});

dropzone.addEventListener('dragleave', (event) => {
  event.preventDefault();
  dropzone.classList.remove('hovered');
});

dropzone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropzone.classList.remove('hovered');
  const file = event.dataTransfer.files[0];
  if (file) handleFile(file);
});

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (file) handleFile(file);
});

dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    fileInput.click();
  }
});

updateDownloadText();
resetSelection();