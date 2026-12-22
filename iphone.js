// Versão de iPhone: guarda o app no aparelho (sem internet) e, no Safari, mostra como instalar.
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(e => console.error("[iphone] não guardou o app no aparelho:", e));
    });
  }
  // Pede ao sistema para não limpar o progresso quando faltar espaço.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const instalado = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const testar = /[?&]instalar/.test(location.search);
  let dispensado = false;
  try { dispensado = sessionStorage.getItem("instalar-depois") === "1"; } catch (e) { /* sem armazenamento: só mostra de novo */ }
  if (instalado || !(ios || testar) || dispensado) return;

  // O Safari e o ícone guardam o progresso em lugares separados: quem estuda no Safari e instala depois começa do zero.
  const compartilhar = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  const d = document.createElement("div");
  d.className = "instalar";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-label", "Como instalar");
  d.innerHTML = `<div class="instalar-in">
    <img src="icone-180.png" alt="">
    <h1>Instale o Estudos TJSP</h1>
    <p>São três toques, no <b>Safari</b>. Depois ele abre pelo ícone, em tela cheia, e funciona sem internet.</p>
    <ol>
      <li><span>Toque em <b>Compartilhar</b> ${compartilhar}. Se não aparecer, toque antes nos três pontinhos.</span></li>
      <li><span>Desça a lista e toque em <b>Adicionar à Tela de Início</b>.</span></li>
      <li><span>Toque em <b>Adicionar</b> e abra pelo ícone novo.</span></li>
    </ol>
    <p>Estude sempre pelo ícone: o progresso feito aqui no Safari não passa para ele.</p>
    <button type="button">Só quero dar uma olhada agora</button></div>`;
  d.querySelector("button").addEventListener("click", () => {
    try { sessionStorage.setItem("instalar-depois", "1"); } catch (e) { /* idem */ }
    d.remove();
  });
  document.body.appendChild(d);
})();
