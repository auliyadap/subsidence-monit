function toggleDropdown(header) {
  const icon = header.querySelector('.icon');
  const body = header.nextElementSibling;

  if (body.style.display === "block") {
    body.style.display = "none";
    icon.innerHTML = '<i class="fa-solid fa-angles-right"></i>'; // tertutup
  } else {
    body.style.display = "block";
    icon.innerHTML = '<i class="fa-solid fa-angles-down"></i>'; // terbuka
  }
}
