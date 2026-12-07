(() => {
  const DEFAULT_CODE = `int main() {
    int a = 5;
    int b = 3;
    int c = a + b;
    return c;
}`;

  const editor = document.getElementById("c-editor");
  const fileInput = document.getElementById("c-file-input");
  const uploadBtn = document.getElementById("btn-upload");
  const resetBtn = document.getElementById("btn-reset");
  const dropZone = document.getElementById("drop-zone");
  const activeFilename = document.getElementById("active-filename");
  const editorStatus = document.getElementById("editor-status");
  const runCheckbox = document.getElementById("run");
  const baseNames = document.querySelectorAll(".out-basename");

  function setProjectFilename(filename) {
    const cleanName = filename || "main.c";
    const base = cleanName.replace(/\.[^/.]+$/, "") || "main";
    activeFilename.textContent = cleanName;
    baseNames.forEach((el) => {
      el.textContent = base;
    });
  }

  function loadSourceFile(file) {
    if (!file) return;
    const validExt = /\.(c|h|txt)$/i.test(file.name);
    if (!validExt) {
      editorStatus.innerHTML = `Formato no válido (<b>${file.name}</b>). Usa un archivo <code>.c</code>.`;
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      editor.value = e.target.result;
      setProjectFilename(file.name);
      editorStatus.innerHTML = `Archivo <b>${file.name}</b> cargado (${file.size} bytes). Listo para compilar.`;
      // Activa automáticamente el flujo de compilación al cargar un archivo
      runCheckbox.checked = true;
    };
    reader.readAsText(file, "UTF-8");
  }

  // Botón "CARGAR .C"
  uploadBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    loadSourceFile(e.target.files[0]);
    fileInput.value = "";
  });

  // Botón "LIMPIAR"
  resetBtn.addEventListener("click", () => {
    editor.value = DEFAULT_CODE;
    setProjectFilename("main.c");
    runCheckbox.checked = false;
    editorStatus.innerHTML = `Editor restaurado a <b>main.c</b>.`;
  });

  // Arrastrar y soltar (.c) en el recuadro del editor
  let dragDepth = 0;
  ["dragenter", "dragover", "dragleave", "drop"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  dropZone.addEventListener("dragenter", () => {
    dragDepth++;
    dropZone.classList.add("is-dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dragDepth--;
    if (dragDepth <= 0) {
      dragDepth = 0;
      dropZone.classList.remove("is-dragover");
    }
  });

  dropZone.addEventListener("drop", (e) => {
    dragDepth = 0;
    dropZone.classList.remove("is-dragover");
    const file = e.dataTransfer?.files?.[0];
    loadSourceFile(file);
  });

  // Obtener ISA activa y texto de salida visible
  function getActiveIsa() {
    if (document.getElementById("isa-mips").checked) return "mips";
    if (document.getElementById("isa-arm").checked) return "arm";
    return "riscv";
  }

  function getOutputText(paneName) {
    const isa = getActiveIsa();
    const pre = document.querySelector(`.tab-pane[data-pane="${paneName}"] pre[data-isa="${isa}"]`);
    return pre ? pre.textContent : "";
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  // Botones de descarga (.s, .asm, .vhdl)
  document.querySelectorAll("[data-download]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pane = btn.dataset.download;
      const ext = btn.dataset.ext;
      const isa = getActiveIsa();
      const base = (activeFilename.textContent || "main.c").replace(/\.[^/.]+$/, "") || "main";
      const filename = pane === "vhdl" ? `inst_mem_${isa}.vhdl` : `${base}_${isa}.${ext}`;
      triggerDownload(filename, getOutputText(pane));
    });
  });

  // Botones de copiado al portapapeles
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pane = btn.dataset.copy;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(getOutputText(pane));
        btn.textContent = "✔ Copiado";
        setTimeout(() => { btn.textContent = original; }, 1500);
      } catch {
        btn.textContent = "No disponible";
        setTimeout(() => { btn.textContent = original; }, 1500);
      }
    });
  });
})();