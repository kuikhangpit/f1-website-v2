// ครอบการ์ดนักขับทุกใบด้วยลิงก์ไป driver.html?id=นามสกุล (ไม่ต้องแก้ HTML ทีละการ์ด)
// id = นามสกุลตัวพิมพ์เล็กไม่มีสระควบ เช่น Câmara -> camara, Pérez -> perez
document.querySelectorAll(".driver").forEach(card => {
  const lastName = card.querySelector("h3 strong").textContent.trim();
  const id = lastName.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const link = document.createElement("a");
  link.className = "driver-link";
  link.href = "driver.html?id=" + id;
  link.setAttribute("aria-label", "ดูโปรไฟล์ " + lastName);

  card.replaceWith(link);
  link.appendChild(card);
});