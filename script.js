const colorState = {
  red: 120,
  green: 200,
  blue: 80,
  alpha: 255,
  drops: [],
};

const imageState = {
  image: null,
  imageName: "Class sample image",
  imageType: "image/png",
  imageSize: 0,
  lastModified: "Generated in browser",
  rawBytes: null,
};

const lightModes = {
  white: {
    label: "white",
    imageLabel: "Steganography image under white light",
    readout: "White light: the cover image hides the separate color-channel clues.",
    explanation:
      "White light contains red, green, and blue light together. The colored ink reflects and absorbs those parts in different amounts, so the cover image looks like mixed noise.",
  },
  blue: {
    label: "blue",
    imageLabel: "Steganography image under blue light",
    readout: "Blue light: one hidden number becomes easier to see.",
    explanation:
      "Blue light mostly gives the blue channel energy. Blue-reflecting marks stay bright, while red and green marks lose contrast, so a different number stands out.",
  },
  green: {
    label: "green",
    imageLabel: "Steganography image under green light",
    readout: "Green light: another hidden number has the strongest contrast.",
    explanation:
      "Green light favors inks that reflect green wavelengths. Marks that absorb green become dark, so the green-channel pattern separates from the cover image.",
  },
  red: {
    label: "red",
    imageLabel: "Steganography image under red light",
    readout: "Red light: the red-channel clue is now visible.",
    explanation:
      "Red light makes red-reflecting ink bright and makes inks that absorb red look darker. That contrast reveals a number that was hard to notice under white light.",
  },
};

const romanStorySlides = [
  {
    label: "Shave",
    image: "assets/roman-message-shave.png",
    alt: "Roman messenger with hair being cut short before a hidden message is added",
    text: "Make a place where the hidden message can be written.",
  },
  {
    label: "Tattoo",
    image: "assets/roman-message-tattoo.png",
    alt: "Tiny abstract message marks being written across the messenger's forehead",
    text: "Put the message on the forehead where hair can later cover it.",
  },
  {
    label: "Hide",
    image: "assets/roman-message-hide.png",
    alt: "Messenger traveling with grown hair covering the hidden forehead message",
    text: "Let the hair grow forward so the message disappears in plain sight.",
  },
  {
    label: "Reveal",
    image: "assets/roman-message-reveal.png",
    alt: "Hair lifted back at the destination to reveal the forehead message",
    text: "Reverse the cover step to read the message at the destination.",
  },
];

const channels = ["red", "green", "blue", "alpha"];
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function clampByte(value) {
  const number = Number.parseInt(value, 10);
  if (Number.isNaN(number)) return 0;
  return Math.max(0, Math.min(255, number));
}

function toHex(value) {
  return value.toString(16).padStart(2, "0").toUpperCase();
}

function currentRgba() {
  const { red, green, blue, alpha } = colorState;
  return `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(2)})`;
}

function currentHex() {
  const { red, green, blue, alpha } = colorState;
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}${toHex(alpha)}`;
}

function syncChannel(name, value) {
  colorState[name] = clampByte(value);
  $(`#${name}Range`).value = colorState[name];
  $(`#${name}Number`).value = colorState[name];
  renderColorPreview();
}

function renderColorPreview() {
  $("#currentPreview").style.background = currentRgba();
  $("#rgbaValue").textContent = currentRgba();
  $("#hexValue").textContent = currentHex();
  $("#alphaPercent").textContent = `${Math.round((colorState.alpha / 255) * 100)}%`;
}

function addDrop(label = `Drop ${colorState.drops.length + 1}`) {
  colorState.drops.push({
    label,
    red: colorState.red,
    green: colorState.green,
    blue: colorState.blue,
    alpha: colorState.alpha,
  });
  renderDrops();
}

function renderDrops() {
  const list = $("#dropList");
  if (colorState.drops.length === 0) {
    list.innerHTML = `<p class="empty-note">No drops yet. Add two similar colors to compare them.</p>`;
    return;
  }

  list.innerHTML = colorState.drops
    .map((drop, index) => {
      const rgba = `rgba(${drop.red}, ${drop.green}, ${drop.blue}, ${(drop.alpha / 255).toFixed(2)})`;
      const hex = `#${toHex(drop.red)}${toHex(drop.green)}${toHex(drop.blue)}${toHex(drop.alpha)}`;
      return `
        <article class="drop-card">
          <div class="checker-preview drop-swatch">
            <div class="drop-swatch" style="background:${rgba}"></div>
          </div>
          <div class="drop-body">
            <strong>${drop.label}</strong>
            <code>RGBA ${drop.red}, ${drop.green}, ${drop.blue}, ${drop.alpha}</code>
            <code>${hex}</code>
            <button class="button secondary remove-drop" type="button" data-index="${index}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function drawSample(canvas) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f7fbfc";
  ctx.fillRect(0, 0, width, height);

  for (let y = 0; y < height; y += 20) {
    for (let x = 0; x < width; x += 20) {
      ctx.fillStyle = (x + y) % 40 === 0 ? "#ffffff" : "#edf7f9";
      ctx.fillRect(x, y, 20, 20);
    }
  }

  const gradient = ctx.createLinearGradient(30, 25, width - 30, height - 25);
  gradient.addColorStop(0, "#087f8c");
  gradient.addColorStop(0.52, "#2f6fed");
  gradient.addColorStop(1, "#ffd166");
  ctx.fillStyle = gradient;
  ctx.fillRect(32, 34, width - 64, height - 68);

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.fillRect(68, 72, 116, 116);
  ctx.fillStyle = "rgba(232, 72, 85, 0.92)";
  ctx.fillRect(206, 72, 116, 116);
  ctx.fillStyle = "rgba(16, 32, 43, 0.94)";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText("PNG", 92, 138);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fillText("JPEG", 226, 138);

  ctx.fillStyle = "#10202b";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText("Zoom into the pixels", 68, height - 44);
}

function canvasToImage(canvas, name = "Class sample image") {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const img = new Image();
      img.onload = () => {
        imageState.image = img;
        imageState.imageName = name;
        imageState.imageType = "image/png";
        imageState.imageSize = blob?.size || 0;
        imageState.lastModified = "Generated in browser";
        imageState.rawBytes = null;
        resolve();
      };
      img.src = canvas.toDataURL("image/png");
    }, "image/png");
  });
}

function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const bytes = new Uint8Array(reader.result);
      const img = new Image();
      img.onload = () => {
        imageState.image = img;
        imageState.imageName = file.name;
        imageState.imageType = file.type || "Unknown";
        imageState.imageSize = file.size;
        imageState.lastModified = new Date(file.lastModified).toLocaleString();
        imageState.rawBytes = bytes;
        resolve();
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    };
    reader.readAsArrayBuffer(file);
  });
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(size >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function getImageFormatFacts() {
  const type = imageState.imageType.toLowerCase();
  if (type.includes("png")) {
    return {
      format: "PNG",
      compression: "Lossless",
      alpha: "Supported",
      bestFor: "Sharp graphics, transparency, exact pixels",
    };
  }
  if (type.includes("jpeg") || type.includes("jpg")) {
    return {
      format: "JPEG",
      compression: "Lossy",
      alpha: "Not supported",
      bestFor: "Photos and smaller files",
    };
  }
  return {
    format: imageState.imageType || "Unknown",
    compression: "Depends on format",
    alpha: "Depends on format",
    bestFor: "Depends on format",
  };
}

function renderFacts() {
  const img = imageState.image;
  const facts = getImageFormatFacts();
  const totalPixels = img ? img.naturalWidth * img.naturalHeight : 0;
  $("#imageFacts").innerHTML = `
    <div><dt>Name</dt><dd>${imageState.imageName}</dd></div>
    <div><dt>Format</dt><dd>${facts.format}</dd></div>
    <div><dt>MIME type</dt><dd>${imageState.imageType}</dd></div>
    <div><dt>Dimensions</dt><dd>${img?.naturalWidth || 0} x ${img?.naturalHeight || 0}</dd></div>
    <div><dt>Total pixels</dt><dd>${totalPixels.toLocaleString()}</dd></div>
    <div><dt>File size</dt><dd>${formatBytes(imageState.imageSize)}</dd></div>
    <div><dt>Compression</dt><dd>${facts.compression}</dd></div>
    <div><dt>Alpha</dt><dd>${facts.alpha}</dd></div>
    <div><dt>Last modified</dt><dd>${imageState.lastModified}</dd></div>
    <div><dt>Best for</dt><dd>${facts.bestFor}</dd></div>
  `;
}

function readAscii(bytes, start, length) {
  return Array.from(bytes.slice(start, start + length))
    .map((byte) => String.fromCharCode(byte))
    .join("");
}

function readUint32(bytes, offset) {
  return (
    ((bytes[offset] << 24) >>> 0) +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

function decodeAscii(bytes) {
  return Array.from(bytes)
    .map((byte) => String.fromCharCode(byte))
    .join("")
    .replace(/\0+$/g, "")
    .trim();
}

function decodeUtf16Le(bytes) {
  const trimmed = [];
  for (let index = 0; index < bytes.length; index += 2) {
    if (bytes[index] === 0 && bytes[index + 1] === 0) break;
    trimmed.push(bytes[index], bytes[index + 1] || 0);
  }
  if (trimmed.length === 0) return "";
  return new TextDecoder("utf-16le").decode(new Uint8Array(trimmed)).trim();
}

function addField(fields, label, value) {
  const cleanValue = String(value || "").replace(/\s+/g, " ").trim();
  if (!cleanValue) return;
  if (fields.some((field) => field.label === label && field.value === cleanValue)) return;
  fields.push({ label, value: cleanValue });
}

function decodeUtf8(bytes) {
  try {
    return new TextDecoder("utf-8").decode(bytes).replace(/\0+$/g, "").trim();
  } catch {
    return decodeAscii(bytes);
  }
}

function stripXml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function collectXmpTag(xml, tagName) {
  const escaped = tagName.replace(":", "\\:");
  const tagPattern = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, "i");
  const tagMatch = xml.match(tagPattern);
  if (tagMatch) return stripXml(tagMatch[1]);

  const attrPattern = new RegExp(`${escaped}="([^"]+)"`, "i");
  const attrMatch = xml.match(attrPattern);
  return attrMatch ? stripXml(attrMatch[1]) : "";
}

function parseXmpMetadata(xml, fields, blocks) {
  if (!xml || !xml.includes("<")) return;
  blocks.push("XMP metadata block");

  const xmpFields = [
    ["Title", "dc:title"],
    ["Comment", "dc:description"],
    ["Comment", "exif:UserComment"],
    ["Author", "dc:creator"],
    ["Keywords", "dc:subject"],
    ["Copyright", "dc:rights"],
    ["Software", "xmp:CreatorTool"],
    ["Date taken", "xmp:CreateDate"],
    ["Date modified", "xmp:ModifyDate"],
    ["Camera make", "tiff:Make"],
    ["Camera model", "tiff:Model"],
  ];

  xmpFields.forEach(([label, tag]) => {
    addField(fields, label, collectXmpTag(xml, tag));
  });

  const windowsTitle = collectXmpTag(xml, "MicrosoftPhoto:Title");
  const windowsComment = collectXmpTag(xml, "MicrosoftPhoto:LastKeywordXMP");
  addField(fields, "Title", windowsTitle);
  addField(fields, "Keywords", windowsComment);
}

function readTiffShort(bytes, offset, littleEndian) {
  if (littleEndian) return bytes[offset] + (bytes[offset + 1] << 8);
  return (bytes[offset] << 8) + bytes[offset + 1];
}

function readTiffLong(bytes, offset, littleEndian) {
  if (littleEndian) {
    return (
      bytes[offset] +
      (bytes[offset + 1] << 8) +
      (bytes[offset + 2] << 16) +
      ((bytes[offset + 3] << 24) >>> 0)
    );
  }
  return (
    ((bytes[offset] << 24) >>> 0) +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

function getTiffValueBytes(bytes, tiffStart, entryOffset, littleEndian) {
  const type = readTiffShort(bytes, entryOffset + 2, littleEndian);
  const count = readTiffLong(bytes, entryOffset + 4, littleEndian);
  const typeSizes = {
    1: 1,
    2: 1,
    3: 2,
    4: 4,
    5: 8,
    7: 1,
    9: 4,
    10: 8,
  };
  const byteCount = (typeSizes[type] || 1) * count;
  const valueOffset = entryOffset + 8;
  const dataOffset = byteCount <= 4 ? valueOffset : tiffStart + readTiffLong(bytes, valueOffset, littleEndian);
  if (dataOffset < 0 || dataOffset + byteCount > bytes.length) return { type, count, value: new Uint8Array() };
  return { type, count, value: bytes.slice(dataOffset, dataOffset + byteCount) };
}

function decodeTiffValue(bytes, type, littleEndian) {
  if (type === 2) return decodeAscii(bytes);
  if (type === 1 || type === 7) {
    const utf16 = decodeUtf16Le(bytes);
    return utf16 || decodeAscii(bytes);
  }
  if (type === 3 && bytes.length >= 2) return String(readTiffShort(bytes, 0, littleEndian));
  if (type === 4 && bytes.length >= 4) return String(readTiffLong(bytes, 0, littleEndian));
  return decodeAscii(bytes);
}

function parsePngMetadata(bytes) {
  const fields = [];
  const blocks = [];
  if (!bytes || readAscii(bytes, 1, 3) !== "PNG") return { fields, blocks };

  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = readUint32(bytes, offset);
    const type = readAscii(bytes, offset + 4, 4);
    const data = bytes.slice(offset + 8, offset + 8 + length);
    blocks.push(`PNG chunk: ${type} (${formatBytes(length)})`);

    if (type === "tEXt") {
      const separator = data.indexOf(0);
      if (separator > 0) {
        const key = decodeAscii(data.slice(0, separator));
        const value = decodeAscii(data.slice(separator + 1));
        addField(fields, key, value);
      }
    }

    if (type === "iTXt") {
      const separator = data.indexOf(0);
      if (separator > 0) {
        const key = decodeAscii(data.slice(0, separator));
        const compressionFlag = data[separator + 1];
        let cursor = separator + 3;
        const languageEnd = data.indexOf(0, cursor);
        cursor = languageEnd + 1;
        const translatedEnd = data.indexOf(0, cursor);
        cursor = translatedEnd + 1;
        if (compressionFlag === 0 && cursor > 0) {
          const text = decodeUtf8(data.slice(cursor));
          if (key === "XML:com.adobe.xmp") {
            parseXmpMetadata(text, fields, blocks);
          } else {
            addField(fields, key, text);
          }
        } else {
          addField(fields, key, "Compressed text is present");
        }
      }
    }

    if (type === "zTXt") {
      const separator = data.indexOf(0);
      if (separator > 0) {
        addField(fields, decodeAscii(data.slice(0, separator)), "Compressed text is present");
      }
    }

    if (type === "pHYs" && data.length >= 9) {
      const xPixels = readUint32(data, 0);
      const yPixels = readUint32(data, 4);
      addField(fields, "Pixel density", `${xPixels} x ${yPixels} pixels per meter`);
    }

    if (type === "eXIf") {
      parseExifFields(data, 0, fields, blocks);
    }

    offset += 12 + length;
    if (type === "IEND") break;
  }
  return { fields, blocks };
}

function parseJpegMetadata(bytes) {
  const fields = [];
  const blocks = [];
  if (!bytes || bytes[0] !== 0xff || bytes[1] !== 0xd8) return { fields, blocks };

  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xda) {
      blocks.push("JPEG image data starts here");
      break;
    }
    const length = (bytes[offset + 2] << 8) + bytes[offset + 3];
    const label = `0xFF${marker.toString(16).toUpperCase().padStart(2, "0")}`;
    const dataStart = offset + 4;
    const dataEnd = offset + 2 + length;
    const data = bytes.slice(dataStart, dataEnd);

    if (marker === 0xfe) {
      addField(fields, "Comment", decodeAscii(data));
      blocks.push(`JPEG comment block (${formatBytes(length)})`);
    }

    if (marker >= 0xe0 && marker <= 0xef) {
      const name = decodeAscii(data.slice(0, Math.min(16, data.length))).replace(/[^\x20-\x7E]/g, " ");
      blocks.push(`JPEG APP block ${label}: ${name || "binary metadata"} (${formatBytes(length)})`);
      if (marker === 0xe1 && readAscii(data, 0, 6) === "Exif\0\0") {
        parseExifFields(bytes, dataStart + 6, fields, blocks);
      }
      if (marker === 0xe1 && readAscii(data, 0, 29) === "http://ns.adobe.com/xap/1.0/") {
        parseXmpMetadata(decodeUtf8(data.slice(29)), fields, blocks);
      }
    }
    offset += 2 + length;
  }
  return { fields, blocks };
}

function parseExifFields(bytes, tiffStart, fields, blocks) {
  const byteOrder = readAscii(bytes, tiffStart, 2);
  const littleEndian = byteOrder === "II";
  if (!littleEndian && byteOrder !== "MM") return;

  const firstIfdOffset = readTiffLong(bytes, tiffStart + 4, littleEndian);
  const tagNames = {
    0x010e: "Title",
    0x010f: "Camera make",
    0x0110: "Camera model",
    0x0112: "Orientation",
    0x0131: "Software",
    0x0132: "Date taken",
    0x013b: "Author",
    0x8298: "Copyright",
    0x8769: "EXIF section",
    0x9003: "Date taken",
    0x9004: "Date digitized",
    0x9286: "Comment",
    0x9c9b: "Title",
    0x9c9c: "Comment",
    0x9c9d: "Author",
    0x9c9e: "Keywords",
    0x9c9f: "Subject",
  };

  function parseIfd(relativeOffset, name, depth = 0) {
    const ifdOffset = tiffStart + relativeOffset;
    if (depth > 2 || ifdOffset < 0 || ifdOffset + 2 > bytes.length) return;
    const entryCount = readTiffShort(bytes, ifdOffset, littleEndian);
    blocks.push(`${name} entries: ${entryCount}`);

    for (let index = 0; index < entryCount; index += 1) {
      const entryOffset = ifdOffset + 2 + index * 12;
      if (entryOffset + 12 > bytes.length) break;
      const tag = readTiffShort(bytes, entryOffset, littleEndian);
      const label = tagNames[tag];
      if (!label) continue;

      if (tag === 0x8769) {
        const subIfdOffset = readTiffLong(bytes, entryOffset + 8, littleEndian);
        parseIfd(subIfdOffset, "EXIF section", depth + 1);
        continue;
      }

      const { type, value } = getTiffValueBytes(bytes, tiffStart, entryOffset, littleEndian);
      let decoded = decodeTiffValue(value, type, littleEndian);
      if (tag === 0x9286) {
        decoded = decoded.replace(/^ASCII\0\0\0/i, "").replace(/^UNICODE\0/i, "");
      }
      addField(fields, label, decoded);
    }
  }

  parseIfd(firstIfdOffset, "EXIF metadata");
}

function renderMetadata() {
  const list = $("#metadataList");
  if (!imageState.rawBytes) {
    list.innerHTML = `
      <li>Use Upload image to inspect title, comments, author, keywords, camera data, and other saved properties.</li>
    `;
    return;
  }

  const pngMetadata = parsePngMetadata(imageState.rawBytes);
  const jpegMetadata = parseJpegMetadata(imageState.rawBytes);
  const fields = [...pngMetadata.fields, ...jpegMetadata.fields];
  const blocks = [...pngMetadata.blocks, ...jpegMetadata.blocks];

  if (fields.length === 0 && blocks.length === 0) {
    list.innerHTML = `
      <li>No readable metadata was found in this file.</li>
    `;
    return;
  }

  const fieldItems = fields.map((field) => `<li><strong>${field.label}:</strong> ${field.value}</li>`);
  const blockItems = blocks.map((item) => `<li class="metadata-block">${item}</li>`);
  const noFieldItem =
    fields.length === 0
      ? [`<li>No title, comment, author, keyword, or camera property was found.</li>`]
      : [];

  list.innerHTML = [...fieldItems, ...noFieldItem, ...blockItems].join("");
}

function setUploadStatus(message, type = "") {
  const status = $("#uploadStatus");
  if (!status) return;
  status.textContent = message;
  status.className = `upload-status ${type}`.trim();
}

function fitImageToCanvas(img, canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const scale = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, x, y, width, height);
}

function drawMainImage() {
  if (!imageState.image) return;
  fitImageToCanvas(imageState.image, $("#mainCanvas"));
  fitImageToCanvas(imageState.image, $("#pngCanvas"));
  renderFacts();
  renderMetadata();
  updateCompression();
}

function updatePixelReadout(event) {
  const canvas = $("#mainCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height);
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;

  const [red, green, blue, alpha] = ctx.getImageData(x, y, 1, 1).data;
  $("#pixelX").textContent = x;
  $("#pixelY").textContent = y;
  $("#pixelR").textContent = red;
  $("#pixelG").textContent = green;
  $("#pixelB").textContent = blue;
  $("#pixelA").textContent = alpha;
  $("#pixelSwatch").style.background = `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`;

  drawMainImage();
  drawZoomGrid(x, y);
}

function drawZoomGrid(centerX, centerY) {
  const canvas = $("#mainCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const zoom = Number.parseInt($("#zoomSelect").value, 10);
  const cells = 9;
  const size = cells * zoom;
  const startX = Math.max(0, Math.min(canvas.width - cells, centerX - Math.floor(cells / 2)));
  const startY = Math.max(0, Math.min(canvas.height - cells, centerY - Math.floor(cells / 2)));
  const data = ctx.getImageData(startX, startY, cells, cells).data;
  const left = canvas.width - size - 16;
  const top = 16;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(left - 8, top - 8, size + 16, size + 32);
  ctx.strokeStyle = "#10202b";
  ctx.strokeRect(left - 8, top - 8, size + 16, size + 32);

  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      const i = (row * cells + col) * 4;
      ctx.fillStyle = `rgba(${data[i]}, ${data[i + 1]}, ${data[i + 2]}, ${data[i + 3] / 255})`;
      ctx.fillRect(left + col * zoom, top + row * zoom, zoom, zoom);
      ctx.strokeStyle = "rgba(16, 32, 43, 0.22)";
      ctx.strokeRect(left + col * zoom, top + row * zoom, zoom, zoom);
    }
  }

  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    left + Math.floor(cells / 2) * zoom,
    top + Math.floor(cells / 2) * zoom,
    zoom,
    zoom,
  );
  ctx.lineWidth = 1;
  ctx.fillStyle = "#10202b";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.fillText("zoomed pixels", left, top + size + 20);
}

function dataUrlBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.round((base64.length * 3) / 4);
}

function updateCompression() {
  const source = $("#pngCanvas");
  const quality = Number.parseInt($("#qualityRange").value, 10);
  const jpegQuality = quality / 100;
  const pngData = source.toDataURL("image/png");
  const jpegData = source.toDataURL("image/jpeg", jpegQuality);
  const pngBytes = dataUrlBytes(pngData);
  const jpegBytes = dataUrlBytes(jpegData);
  const saved = pngBytes - jpegBytes;

  $("#jpegPreview").src = jpegData;
  $("#qualityValue").textContent = quality;
  $("#pngSize").textContent = `Size: ${formatBytes(pngBytes)}`;
  $("#jpegSize").textContent = `Size: ${formatBytes(jpegBytes)}`;
  $("#sizeDifference").textContent =
    saved > 0
      ? `This JPEG is about ${formatBytes(saved)} smaller than the PNG.`
      : `For this image, PNG is not larger than JPEG at this quality.`;
}

function showView(target) {
  const viewName = target || "welcome";
  const targetView = $(`[data-view="${viewName}"]`) || $('[data-view="welcome"]');

  $$(".view").forEach((view) => {
    view.classList.toggle("active", view === targetView);
  });

  let activeControl = null;
  $$(".lesson-nav .nav-button").forEach((control) => {
    const isActive = control.dataset.target === targetView.dataset.view;
    control.classList.toggle("active", isActive);
    control.setAttribute("aria-current", isActive ? "page" : "false");
    if (isActive) activeControl = control;
  });

  activeControl?.scrollIntoView({ block: "nearest", inline: "center" });

  if (window.location.hash !== `#${targetView.dataset.view}`) {
    window.history.replaceState(null, "", `#${targetView.dataset.view}`);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (targetView.dataset.view === "png-lab") {
    drawMainImage();
  }
}

function setupNavigation() {
  $$("[data-target]").forEach((control) => {
    control.addEventListener("click", (event) => {
      const target = control.dataset.target;
      if (!target) return;
      event.preventDefault();
      showView(target);
    });
  });

  window.addEventListener("hashchange", () => {
    showView(window.location.hash.replace("#", ""));
  });

  window.addEventListener("pageshow", () => {
    showView(window.location.hash.replace("#", "") || "welcome");
  });

  showView(window.location.hash.replace("#", "") || "welcome");
}

function setupLightDemo() {
  const demo = $("#lightDemo");
  if (!demo) return;

  const choices = $$(".light-choice");
  const image = $("#lightImage");
  const imageButton = $("#lightImageButton");
  const description = $("#lightDescription");
  const readout = $("#lightReadout");
  const order = ["white", "blue", "green", "red"];
  let activeIndex = 0;

  function setLight(light) {
    const mode = lightModes[light] || lightModes.white;
    activeIndex = order.indexOf(light);
    if (activeIndex < 0) activeIndex = 0;

    demo.dataset.light = light;
    image.setAttribute("aria-label", mode.imageLabel);
    imageButton.setAttribute("aria-label", `Change light color. Current light: ${mode.label}.`);
    description.textContent = mode.explanation;
    readout.textContent = mode.readout;

    choices.forEach((choice) => {
      const isActive = choice.dataset.light === light;
      choice.classList.toggle("active", isActive);
      choice.setAttribute("aria-pressed", String(isActive));
    });
  }

  choices.forEach((choice) => {
    choice.addEventListener("click", () => setLight(choice.dataset.light));
  });

  imageButton.addEventListener("click", () => {
    const nextLight = order[(activeIndex + 1) % order.length];
    setLight(nextLight);
  });

  setLight("white");
}

function setupRomanCarousel() {
  const carousel = $("#romanCarousel");
  if (!carousel) return;

  const image = $("#romanCarouselImage");
  const step = $("#romanCarouselStep");
  const text = $("#romanCarouselText");
  const dots = $$(".carousel-dot");
  let activeIndex = 0;

  function showSlide(index) {
    activeIndex = (index + romanStorySlides.length) % romanStorySlides.length;
    const slide = romanStorySlides[activeIndex];

    image.src = slide.image;
    image.alt = slide.alt;
    step.textContent = `${activeIndex + 1} of ${romanStorySlides.length}: ${slide.label}`;
    text.textContent = slide.text;

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeIndex;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  $("#romanPrevButton").addEventListener("click", () => showSlide(activeIndex - 1));
  $("#romanNextButton").addEventListener("click", () => showSlide(activeIndex + 1));
  dots.forEach((dot) => {
    dot.addEventListener("click", () => showSlide(Number.parseInt(dot.dataset.romanSlide, 10)));
  });

  showSlide(0);
}

async function resetToSample() {
  const sample = $("#sampleCanvas");
  drawSample(sample);
  await canvasToImage(sample);
  drawMainImage();
  setUploadStatus("Using the sample image.", "");
}

function setupColorTool() {
  channels.forEach((name) => {
    $(`#${name}Range`).addEventListener("input", (event) => syncChannel(name, event.target.value));
    $(`#${name}Number`).addEventListener("input", (event) => syncChannel(name, event.target.value));
  });

  $("#addDropButton").addEventListener("click", () => addDrop());
  $("#nearTwinButton").addEventListener("click", () => {
    addDrop("Original");
    syncChannel("red", Math.min(255, colorState.red + 1));
    addDrop("Near twin");
  });
  $("#clearDropsButton").addEventListener("click", () => {
    colorState.drops = [];
    renderDrops();
  });
  $("#dropList").addEventListener("click", (event) => {
    if (!event.target.matches(".remove-drop")) return;
    colorState.drops.splice(Number.parseInt(event.target.dataset.index, 10), 1);
    renderDrops();
  });

  renderColorPreview();
  addDrop("Drop 1");
  syncChannel("red", 121);
  addDrop("Drop 2");
  syncChannel("red", 120);
}

function setupImageTool() {
  $("#useSampleButton").addEventListener("click", resetToSample);
  async function loadSelectedFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/") && !/\.(png|jpe?g|jfif|webp|gif|bmp)$/i.test(file.name)) {
      setUploadStatus("That file does not look like a supported image.", "error");
      return;
    }

    try {
      setUploadStatus(`Loading ${file.name}...`);
      await fileToImage(file);
      drawMainImage();
      setUploadStatus(`Loaded ${file.name}.`, "success");
    } catch (error) {
      setUploadStatus("This browser could not read that image file.", "error");
    }
  }

  $("#imageUpload").addEventListener("change", async (event) => {
    await loadSelectedFile(event.target.files?.[0]);
  });

  const dropZone = $("#dropZone");
  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", async (event) => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
    await loadSelectedFile(event.dataTransfer.files?.[0]);
  });
  $("#mainCanvas").addEventListener("mousemove", updatePixelReadout);
  $("#zoomSelect").addEventListener("change", drawMainImage);
  $("#qualityRange").addEventListener("input", updateCompression);
}

document.addEventListener("DOMContentLoaded", async () => {
  setupNavigation();
  setupLightDemo();
  setupRomanCarousel();
  setupColorTool();
  setupImageTool();
  await resetToSample();
});
