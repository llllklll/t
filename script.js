/* ==================================
  إعدادات محاكاة — بدون سيرفر
================================== */
const SERVER_HTTP = ""; // غير مستخدم في المحاكاة
const SERVER_WS = "";   // غير مستخدم في المحاكاة

let alerts = [];
let seats = [];

const SVG_NS = "http://www.w3.org/2000/svg";

/* ==================================
  عند تحميل الصفحة
================================== */
window.addEventListener("DOMContentLoaded", () => {
  const alertsList = document.getElementById("alertsList");
  const selectedInfo = document.getElementById("selectedInfo");
  const selectedSeatChip = document.getElementById("selectedSeat");
  const etaChip = document.getElementById("etaChip");
  const routePath = document.getElementById("routePath");
  const patientMarker = document.getElementById("patientMarker");
  const responderMarker = document.getElementById("responderMarker");
  const hospitalsDiv = document.getElementById("hospitals");
  const seatsGroup = document.getElementById("seats");

  if (patientMarker) patientMarker.style.display = "none";

  /* تحويل رقم المقعد لإحداثيات */
  function seatToCoordinates(seatId) {
    const s = seats.find(x => x.id === seatId);
    return s ? { x: s.x, y: s.y } : { x: -10, y: -10 };
  }

  /* ==================================
      بناء مقاعد القاعة
  ================================== */
  function buildSeats() {
    seats = [];
    const startX = 80, startY = 80, dx = 40, dy = 28;
    let id = 1;
    if (seatsGroup) seatsGroup.innerHTML = "";
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 20; c++) {
        const x = startX + c * dx + (r % 2 ? 10 : 0);
        const y = startY + r * dy;

        const seatId = "S" + id;
        seats.push({ id: seatId, x, y });

        if (seatsGroup) {
          const circle = document.createElementNS(SVG_NS, "circle");
          circle.setAttribute("data-seat", seatId);
          circle.setAttribute("cx", x);
          circle.setAttribute("cy", y);
          circle.setAttribute("r", 6);
          circle.setAttribute("fill", "#6dbcd8");
          seatsGroup.appendChild(circle);
        }
        id++;
      }
    }
  }

  /* ==================================
      عرض قائمة البلاغات
  ================================== */
  function renderAlerts() {
    if (!alertsList) return;
    alertsList.innerHTML = alerts.map(a => `
      <div class="alert" data-uuid="${a.uuid}">
        <div class="badge">${a.seatId.replace("S","")}</div>
        <div class="meta">
          <div><strong>${a.seatId}</strong></div>
          <div class="small">${new Date(a.ts).toLocaleTimeString()}</div>
        </div>
        <button class="ghost" data-open="${a.uuid}">عرض</button>
      </div>
    `).join("");
  }

  /* ==================================
      فتح بلاغ
  ================================== */
  function openAlert(uuid) {
    const a = alerts.find(x => x.uuid === uuid);
    if (!a) return;

    if (patientMarker) {
      patientMarker.style.display = "block";
      patientMarker.setAttribute("cx", a.x);
      patientMarker.setAttribute("cy", a.y);
    }

    if (selectedSeatChip) selectedSeatChip.textContent = a.seatId;

    if (selectedInfo) {
      selectedInfo.innerHTML = `
        <div><strong>${a.seatId}</strong></div>
        <div class="small">مسعف مخصص: —</div>
        <button class="ghost" id="routeBtn" data-id="${a.uuid}" style="margin-top:8px">إظهار الطريق</button>
      `;
    }

    /* ✨✨ الإضافة الوحيدة هنا فقط ✨✨ */
    hospitalsDiv.innerHTML = `
      <div class="hospital"><strong>مستشفى الملك فهد</strong> – 2.1 km – <span>مزدحم</span></div>
      <div class="hospital"><strong>مستشفى الملك سعود</strong> – 3.4 km – <span>متوسط الازدحام</span></div>
      <div class="hospital"><strong>مستشفى قوى الأمن</strong> – 5.8 km – <span>غير مزدحم</span></div>
    `;
  }

  /* ==================================
      رسم الطريق
  ================================== */
  function drawRouteToAlert(a) {
    if (!a) return;
    if (!routePath || !etaChip || !responderMarker) return;

    const sx = parseFloat(responderMarker.getAttribute("cx") || "0");
    const sy = parseFloat(responderMarker.getAttribute("cy") || "0");

    const mx = (sx + a.x) / 2;
    const my = Math.min(sy, a.y) - 80;

    const d = `M ${sx} ${sy} Q ${mx} ${my} ${a.x} ${a.y}`;
    routePath.setAttribute("d", d);

    const dist = Math.hypot(a.x - sx, a.y - sy);
    etaChip.textContent = "ETA: " + Math.round(dist) + " px";
  }

  const clearRouteBtn = document.getElementById("clearRoute");
  if (clearRouteBtn) {
    clearRouteBtn.addEventListener("click", () => {
      if (routePath) routePath.setAttribute("d", "");
      if (etaChip) etaChip.textContent = "ETA: -";
    });
  }

  alertsList?.addEventListener("click", e => {
    const openId = e.target?.dataset?.open;
    if (openId) openAlert(openId);
  });

  selectedInfo?.addEventListener("click", e => {
    if (e.target?.id === "routeBtn") {
      const uuid = e.target.dataset.id;
      const a = alerts.find(x => x.uuid === uuid);
      drawRouteToAlert(a);
    }
  });

  const simulateBtn = document.getElementById("simulateAlert");
  if (simulateBtn) {
    simulateBtn.addEventListener("click", () => {
      const seat = "S" + Math.floor(Math.random() * 200 + 1);
      const c = seatToCoordinates(seat);

      const alertObj = {
        uuid: String(Date.now()),
        seatId: seat,
        x: c.x,
        y: c.y,
        ts: Date.now()
      };

      alerts.unshift(alertObj);
      renderAlerts();
    });
  }

  const clearAlertsBtn = document.getElementById("clearAlerts");
  if (clearAlertsBtn) {
    clearAlertsBtn.addEventListener("click", () => {
      alerts = [];
      renderAlerts();
      if (patientMarker) patientMarker.style.display = "none";
      if (routePath) routePath.setAttribute("d", "");
      if (etaChip) etaChip.textContent = "ETA: -";
    });
  }

  buildSeats();
  renderAlerts();
});