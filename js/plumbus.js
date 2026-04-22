const secondModal = document.querySelector(".modal");
const secondOpenBtn = document.querySelector(".btn_plm");
const secondCloseBtn = secondModal.querySelector(".modal_close");

const openSecondModal = () => {
    secondModal.style.display = "block";
};

const closeSecondModal = () => {
    secondModal.style.display = "none";
};

secondOpenBtn.addEventListener("click", openSecondModal);
secondCloseBtn.addEventListener("click", closeSecondModal);

secondModal.addEventListener("click", (e) => {
    if (e.target === secondModal) {
        closeSecondModal();
    }
});