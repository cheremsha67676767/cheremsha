
// Активное состояние навигации

const navLinks = document.querySelectorAll(".nav a");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});


// Обновление навигации при прокрутке

const sections = document.querySelectorAll("main section[id]");

function updateNavigation() {
  let currentSection = "home";

  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) {
      currentSection = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + currentSection
    );
  });
}

window.addEventListener("scroll", updateNavigation, {
  passive: true
});

updateNavigation();


// Параллакс для окон и облаков

const visual = document.querySelector(".visual");

if (
  visual &&
  window.matchMedia("(pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {

  const floaters = visual.querySelectorAll(
    ".window, .cloud, .spark"
  );

  visual.addEventListener("pointermove", (event) => {

    const rect = visual.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    floaters.forEach((item, index) => {

      const depth = (index + 1) * 3;

      item.style.translate = `${x * depth}px ${y * depth}px`;

    });

  });

  visual.addEventListener("pointerleave", () => {

    floaters.forEach((item) => {
      item.style.translate = "0 0";
    });

  });

}


// Загрузка превью проектов

const projectImages = document.querySelectorAll(
  ".project-preview img"
);

projectImages.forEach((image) => {

  const placeholder = image.parentElement.querySelector(
    ".project-placeholder"
  );

  function showImage() {

    image.hidden = false;

    if (placeholder) {
      placeholder.hidden = true;
    }

  }

  function showPlaceholder() {

    image.hidden = true;

    if (placeholder) {
      placeholder.hidden = false;
    }

  }

  image.addEventListener("load", showImage);
  image.addEventListener("error", showPlaceholder);

  image.loading = "eager";

  if (image.complete) {

    if (image.naturalWidth > 0) {
      showImage();
    } else {
      showPlaceholder();
    }

  }

});


// Модальное окно просмотра проектов

const modal = document.getElementById("project-modal");
const modalTitle = document.getElementById("modal-title");
const modalContent = document.getElementById("modal-content");
const modalClose = document.getElementById("modal-close");

const projectButtons = document.querySelectorAll(
  ".project-button"
);


// Сообщение, если файл не найден

function showError(src) {

  const message = document.createElement("div");
  message.className = "modal-message";

  const heading = document.createElement("h3");
  heading.textContent = "PROJECT COMING SOON";

  const description = document.createElement("p");

  description.textContent =
    "Не удалось открыть проект. Проверьте, загружен ли файл: " + src;

  message.append(heading, description);

  modalContent.replaceChildren(message);

}


// Открытие проекта

function openProject(type, title, src) {

  if (type === 'game') {
    window.location.assign(src);
    return;
  }

  modalTitle.textContent = title;
  modalContent.replaceChildren();

  if (!modal.open) {
    modal.showModal();
  }

  document.body.style.overflow = "hidden";


  // Просмотр комикса

  if (type === "comic") {

    const image = document.createElement("img");

    image.alt = title;

    image.addEventListener("error", () => {

      if (modalContent.contains(image)) {
        showError(src);
      }

    });

    modalContent.appendChild(image);

    image.src = src;

  }


  // Просмотр видеоролика

  if (type === "video") {

    const video = document.createElement("video");

    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;

    video.addEventListener("error", () => {

      if (modalContent.contains(video)) {
        showError(src);
      }

    });

    modalContent.appendChild(video);

    video.src = src;

  }



}


// Обработка нажатий на кнопки проектов

projectButtons.forEach((button) => {

  button.addEventListener("click", () => {

    const type = button.dataset.project;
    const title = button.dataset.title;
    const src = button.dataset.src;

    openProject(type, title, src);

  });

});


// Закрытие окна

function closeProject() {

  modal.close();

}

modalClose.addEventListener("click", closeProject);


// Закрытие по нажатию на фон

modal.addEventListener("click", (event) => {

  if (event.target === modal) {
    closeProject();
  }

});


// Очистка после закрытия окна
// Также срабатывает при нажатии Escape

modal.addEventListener("close", () => {

  modalContent.replaceChildren();

  document.body.style.overflow = "";

});
