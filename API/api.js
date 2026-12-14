const API = 'https://pokeapi.co/api/v2';

const grid = document.getElementById('grid');
const search = document.getElementById('search');
const modal = document.getElementById('modal');
const detail = document.getElementById('detail');
const closeBtn = document.getElementById('close-btn');

let allPokemon = [];


// Скачивает данные по ссылке и превращает их в объект
async function getData(url) {
  const response = await fetch(url);

  // Если сервер ответил ошибкой (например, 404), сообщаем о ней
  if (!response.ok) {
    throw new Error('Ошибка запроса: ' + response.status);
  }

  return response.json();
}


// Загружает список покемонов и показывает его
async function loadList() {
  grid.innerHTML = 'Загрузка...';

  try {
    const data = await getData(API + '/pokemon?limit=2000');
    allPokemon = data.results; // у каждого есть name и url
    showCards(allPokemon);
  } catch (error) {
    grid.innerHTML = 'Не удалось загрузить список покемонов.';
    console.error(error);
  }
}


// Рисует карточки для переданного списка
function showCards(list) {
  grid.innerHTML = ''; // очищаем старые карточки

  for (const pokemon of list) {
    // url выглядит так: .../pokemon/25/
    // Делим его по "/" и берём предпоследний кусочек: это номер
    const id = pokemon.url.split('/').at(-2);

    const card = document.createElement('div');
    card.className = 'card';

    // loading="lazy": картинка грузится, только когда до неё долистали
    card.innerHTML = `
      <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png" alt="${pokemon.name}" loading="lazy">
      <div>${pokemon.name}</div>
    `;

    // По клику открываем подробности
    card.addEventListener('click', () => showDetail(pokemon.url));

    grid.appendChild(card);
  }
}


// Открывает окно и показывает характеристики покемона
async function showDetail(url) {
  modal.classList.add('open');
  detail.innerHTML = 'Загрузка...';

  try {
    const pokemon = await getData(url);

    // map берёт из каждого элемента только название, join склеивает через запятую
    const types = pokemon.types.map(item => item.type.name).join(', ');
    const abilities = pokemon.abilities.map(item => item.ability.name).join(', ');

    // Делаем из каждой характеристики пункт списка
    const stats = pokemon.stats
      .map(item => `<li><span>${item.stat.name}</span><b>${item.base_stat}</b></li>`)
      .join('');

    // Берём большую картинку, а если её нет, то маленькую
    const image = pokemon.sprites.other['official-artwork'].front_default
      || pokemon.sprites.front_default;

    // Рост и вес приходят в дециметрах и гектограммах, поэтому делим на 10
    detail.innerHTML = `
      <h2>${pokemon.name} (#${pokemon.id})</h2>
      <img src="${image}" alt="${pokemon.name}">
      <p><b>Типы:</b> ${types}</p>
      <p><b>Рост:</b> ${pokemon.height / 10} м</p>
      <p><b>Вес:</b> ${pokemon.weight / 10} кг</p>
      <p><b>Способности:</b> ${abilities}</p>
      <ul>${stats}</ul>
    `;
  } catch (error) {
    detail.innerHTML = 'Не удалось загрузить характеристики.';
    console.error(error);
  }
}


// Поиск: срабатывает при каждом изменении текста в поле
search.addEventListener('input', () => {
  const text = search.value.trim().toLowerCase();

  // Оставляем только тех, в чьём имени есть введённый текст
  const found = allPokemon.filter(pokemon => pokemon.name.includes(text));

  showCards(found);
});


// Закрытие окна по кнопке
closeBtn.addEventListener('click', () => {
  modal.classList.remove('open');
});

// Закрытие окна по клику на тёмный фон
modal.addEventListener('click', event => {
  // event.target: то, по чему именно кликнули
  if (event.target === modal) {
    modal.classList.remove('open');
  }
});


loadList();
