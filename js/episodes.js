let searchValue = "";
let allEpisodes = [];

const episodes = async () => {
    try {
        let url = "https://rickandmortyapi.com/api/episode";
        let all = [];

        while (url) {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Ошибка загрузки JSON");
            }

            const data = await response.json();

            all = [...all, ...data.results];
            url = data.info.next;
        }

        allEpisodes = all;

        renderEpisodes();

    } catch (error) {
        console.error(error);
    }
};

const renderEpisodes = () => {
    const container = document.querySelector('.episodes_list');
    container.innerHTML = "";

    const modal = document.getElementById('modal_episodes');
    const modalBody = document.getElementById('modal_body');
    const closeBtn = modal.querySelector('.close');

    const filtered = allEpisodes.filter(ep =>
        ep.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    if (filtered.length === 0) {
        container.innerHTML = "<p>Ничего не найдено</p>";
        return;
    }

    filtered.forEach(({ name, air_date, episode, characters }) => {
        const card = document.createElement("div");
        card.classList.add('card');

        card.innerHTML = `
            <h3>${name}</h3>
            <p><strong>Episode:</strong> ${episode}</p>
            <p><strong>Air date:</strong> ${air_date}</p>
            <button class="open-modal btn">See characters</button>
        `;

        const button = card.querySelector('.open-modal');

        button.addEventListener('click', async () => {
            console.log('click');
            
            modalBody.innerHTML = `<p>Loading...</p>`;
            modal.classList.add('active');

            try {
                const requests = characters.map(url => fetch(url));
                const responses = await Promise.all(requests);
                const data = await Promise.all(responses.map(res => res.json()));

                modalBody.innerHTML = `
                    <h2>${name}</h2>
                    <p><strong>Episode:</strong> ${episode}</p>
                    <p><strong>Air date:</strong> ${air_date}</p>
                    <h3>Characters:</h3>
                    <ul>
                        ${data.map(char => `<li>${char.name}</li>`).join('')}
                    </ul>
                `;
            } catch (error) {
                modalBody.innerHTML = "<p>Ошибка загрузки персонажей</p>";
                console.error(error);
            }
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



episodes()