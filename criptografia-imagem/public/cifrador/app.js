const MAX_KEY_DIMENSION = 4096;

const widthInput = document.querySelector("#key-width");
const heightInput = document.querySelector("#key-height");
const keyStatus = document.querySelector("#key-status");
const processStatus = document.querySelector("#process-status");
const generateButton = document.querySelector("#generate-key");
const processButton = document.querySelector("#process-image");
const originalImageInput = document.querySelector("#original-image");
const encryptKeyInput = document.querySelector("#encrypt-key");
const encryptedImageInput = document.querySelector("#encrypted-image");
const decryptKeyInput = document.querySelector("#decrypt-key");
const encryptMode = document.querySelector("#encrypt");
const decryptMode = document.querySelector("#decrypt");
const encryptGuide = document.querySelector("#encrypt-guide");
const decryptGuide = document.querySelector("#decrypt-guide");
const themeToggle = document.querySelector("#theme-toggle");
const themeLabel = themeToggle.querySelector(".theme-label");
const themeColorMeta = document.querySelector("#theme-color");
let generatedKeyFile = null;
let processing = false;

function applyTheme(theme, persist = false) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    `Alternar para tema ${isDark ? "claro" : "escuro"}`,
  );
  themeToggle.title = `Alternar para tema ${isDark ? "claro" : "escuro"}`;
  themeLabel.textContent = isDark ? "Claro" : "Escuro";
  themeColorMeta.content = isDark ? "#111019" : "#f5f7fb";

  if (persist) {
    try {
      localStorage.setItem("cifrador-theme", isDark ? "dark" : "light");
    } catch (error) {
      console.warn("A preferência de tema não pôde ser salva.", error);
    }
  }
}

function showKeyStatus(message, state) {
  keyStatus.textContent = message;
  if (state) {
    keyStatus.dataset.state = state;
  } else {
    delete keyStatus.dataset.state;
  }
}

function showProcessStatus(message, state) {
  processStatus.textContent = message;
  if (state) {
    processStatus.dataset.state = state;
  } else {
    delete processStatus.dataset.state;
  }
}

function updateWorkflowGuide() {
  encryptGuide.hidden = decryptMode.checked;
  decryptGuide.hidden = encryptMode.checked;
}

function encodeRgbBmp(width, height, rgbPixels) {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const imageSize = rowSize * height;
  const pixelOffset = 54;
  const fileSize = pixelOffset + imageSize;
  if (fileSize > 0xffffffff) {
    throw new Error("A imagem é grande demais para ser salva como BMP.");
  }

  const bytes = new Uint8Array(fileSize);
  const header = new DataView(bytes.buffer);

  bytes[0] = 0x42;
  bytes[1] = 0x4d;
  header.setUint32(2, fileSize, true);
  header.setUint32(10, pixelOffset, true);
  header.setUint32(14, 40, true);
  header.setInt32(18, width, true);
  header.setInt32(22, height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 24, true);
  header.setUint32(34, imageSize, true);

  for (let y = 0; y < height; y += 1) {
    const sourceRow = y * width * 3;
    const targetRow = pixelOffset + (height - y - 1) * rowSize;
    for (let x = 0; x < width; x += 1) {
      const source = sourceRow + x * 3;
      const target = targetRow + x * 3;
      bytes[target] = rgbPixels[source + 2];
      bytes[target + 1] = rgbPixels[source + 1];
      bytes[target + 2] = rgbPixels[source];
    }
  }

  return new Blob([bytes], { type: "image/bmp" });
}

function makeBmpKey(width, height) {
  const pixels = new Uint8Array(width * height * 3);
  const maxRandomValues = 65536;
  for (let offset = 0; offset < pixels.length; offset += maxRandomValues) {
    crypto.getRandomValues(pixels.subarray(offset, offset + maxRandomValues));
  }
  return encodeRgbBmp(width, height, pixels);
}

async function readImageDimensions(file) {
  const image = await createImageBitmap(file);
  try {
    return { width: image.width, height: image.height };
  } finally {
    image.close();
  }
}

async function readRgbPixels(file, flattenTransparency) {
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error(`Não foi possível abrir "${file.name}". Confira se o formato da imagem é válido.`);
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      throw new Error("O navegador não conseguiu preparar a imagem para processamento.");
    }

    if (flattenTransparency) {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, image.width, image.height);
    }
    context.imageSmoothingEnabled = false;
    context.drawImage(image, 0, 0);

    const rgba = context.getImageData(0, 0, image.width, image.height).data;
    const rgb = new Uint8Array(image.width * image.height * 3);
    for (let source = 0, target = 0; source < rgba.length; source += 4, target += 3) {
      rgb[target] = rgba[source];
      rgb[target + 1] = rgba[source + 1];
      rgb[target + 2] = rgba[source + 2];
    }

    return { width: image.width, height: image.height, pixels: rgb };
  } finally {
    image.close();
  }
}

function downloadBlob(blob, filename) {
  const downloadUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = filename;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

function currentFiles() {
  if (encryptMode.checked) {
    return {
      image: originalImageInput.files[0],
      key: generatedKeyFile || encryptKeyInput.files[0],
      operation: "encrypt",
    };
  }

  return {
    image: encryptedImageInput.files[0],
    key: decryptKeyInput.files[0],
    operation: "decrypt",
  };
}

function updateProcessButton() {
  const files = currentFiles();
  processButton.disabled = processing || !files.image || !files.key;
}

applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
});

async function processSelectedImages() {
  if (processing) {
    return;
  }

  const files = currentFiles();
  if (!files.image || !files.key) {
    showProcessStatus("Selecione a imagem e a chave BMP para continuar.", "error");
    return;
  }

  processing = true;
  updateProcessButton();
  showProcessStatus("Processando imagem neste dispositivo…");

  try {
    const [image, key] = await Promise.all([
      readRgbPixels(files.image, files.operation === "encrypt"),
      readRgbPixels(files.key, false),
    ]);

    if (image.width !== key.width || image.height !== key.height) {
      throw new Error(
        `As dimensões não correspondem: imagem ${image.width} × ${image.height} px; chave ${key.width} × ${key.height} px.`,
      );
    }

    const outputPixels = new Uint8Array(image.pixels.length);
    for (let index = 0; index < outputPixels.length; index += 1) {
      outputPixels[index] = image.pixels[index] ^ key.pixels[index];
    }

    const output = encodeRgbBmp(image.width, image.height, outputPixels);
    const filename =
      files.operation === "encrypt"
        ? "imagem-criptografada.bmp"
        : "imagem-descriptografada.bmp";
    downloadBlob(output, filename);
    showProcessStatus(`Concluído. O arquivo ${filename} foi baixado.`, "success");
  } catch (error) {
    showProcessStatus(`Não foi possível processar a imagem: ${error.message}`, "error");
  } finally {
    processing = false;
    updateProcessButton();
  }
}

originalImageInput.addEventListener("change", async () => {
  const file = originalImageInput.files[0];
  if (!file) {
    updateProcessButton();
    return;
  }

  try {
    const dimensions = await readImageDimensions(file);
    if (
      dimensions.width < 1 ||
      dimensions.height < 1 ||
      dimensions.width > MAX_KEY_DIMENSION ||
      dimensions.height > MAX_KEY_DIMENSION
    ) {
      showKeyStatus(
        `A imagem precisa ter até ${MAX_KEY_DIMENSION} px em cada dimensão para gerar a chave aqui.`,
        "error",
      );
      updateProcessButton();
      return;
    }

    widthInput.value = dimensions.width;
    heightInput.value = dimensions.height;
    showKeyStatus(
      `Dimensões da imagem preenchidas: ${dimensions.width} × ${dimensions.height} px.`,
    );
  } catch (error) {
    showKeyStatus(error.message, "error");
  }
  updateProcessButton();
});

generateButton.addEventListener("click", () => {
  const width = Number(widthInput.value);
  const height = Number(heightInput.value);

  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > MAX_KEY_DIMENSION ||
    height > MAX_KEY_DIMENSION
  ) {
    showKeyStatus(
      `Informe largura e altura entre 1 e ${MAX_KEY_DIMENSION} px.`,
      "error",
    );
    return;
  }

  if (!window.crypto || !crypto.getRandomValues) {
    showKeyStatus(
      "Este navegador não oferece geração segura de chaves. Abra a página em um navegador atualizado.",
      "error",
    );
    return;
  }

  try {
    const keyBlob = makeBmpKey(width, height);
    downloadBlob(keyBlob, "chave.bmp");
    generatedKeyFile = new File([keyBlob], "chave.bmp", { type: "image/bmp" });

    const keyHint = encryptKeyInput.closest(".file-picker").querySelector(".file-hint");
    keyHint.textContent = "chave.bmp (gerada)";
    showKeyStatus(
      `Chave de ${width} × ${height} px baixada e pronta para criptografar.`,
      "success",
    );
  } catch (error) {
    showKeyStatus(`Não foi possível gerar a chave: ${error.message}`, "error");
  }
  updateProcessButton();
});

document.querySelectorAll(".file-input").forEach((input) => {
  input.addEventListener("change", () => {
    const hint = input.closest(".file-picker").querySelector(".file-hint");
    hint.textContent = input.files[0]?.name || "Nenhum arquivo selecionado";

    if (input === encryptKeyInput) {
      generatedKeyFile = null;
    }
    updateProcessButton();
  });
});

[encryptMode, decryptMode].forEach((mode) => {
  mode.addEventListener("change", () => {
    updateWorkflowGuide();
    showProcessStatus("");
    updateProcessButton();
  });
});

processButton.addEventListener("click", processSelectedImages);
updateWorkflowGuide();
updateProcessButton();
