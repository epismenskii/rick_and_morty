let searchValue = "";
let allCharacters = [];

const characters = async () => {
    try {
        const response = await fetch("../data/characters.json");

        if (!response.ok) {
            throw new Error("Ошибка загрузки JSON");
        }

        const data = await response.json();

        allCharacters = data;

        renderCharacters();

    } catch (error) {
        console.error(error);
    }
};

const renderCharacters = () => {
    const container = document.querySelector('.characters_list');
    container.innerHTML = "";

    const modal = document.getElementById('modal_characters');
    const modalBody = document.getElementById('modal_body');
    const closeBtn = modal.querySelector('.close');
    const filtered = allCharacters.filter(char =>
        char.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    if (filtered.length === 0) {
        container.innerHTML = "<p>Ничего не найдено</p>";
        return;
    }

    filtered.forEach(({ name, status, species, location, image }) => {
        const card = document.createElement("div");
        card.classList.add('card');

        card.innerHTML = `
            <img src="${image}" alt="${name}">
            <h3>${name}</h3>
            <p><strong>Status:</strong> ${status}</p>
            <button class="open-modal btn">See more</button>
        `;

        const button = card.querySelector('.open-modal');

        button.addEventListener('click', () => {
            modalBody.innerHTML = `
                <h2>${name}</h2>
                <img src="${image}" alt="${name}" style="width:100%; border-radius:10px; margin: 10px 0;">
                <p><strong>Status:</strong> ${status}</p>
                <p><strong>Species:</strong> ${species}</p>
                <p><strong>Location:</strong> ${location}</p>
            `;
            modal.classList.add('active');
        });

        container.appendChild(card);
    });

    closeBtn.onclick = () => modal.classList.remove('active');

    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    };
};

document.addEventListener('DOMContentLoaded', () => {
    characters();

    const inputSearchElement = document.querySelector('#search');

    inputSearchElement.addEventListener("input", (e) => {
        searchValue = e.target.value;
        renderCharacters();
    });
});
