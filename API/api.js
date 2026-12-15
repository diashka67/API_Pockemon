// Адрес API, откуда берём данные
const API = 'https://pokeapi.co/api/v2';

// Находим нужные элементы на странице
const grid = document.getElementById('grid');
const search = document.getElementById('search');
const modal = document.getElementById('modal');
const detail = document.getElementById('detail');
const closeBtn = document.getElementById('close-btn');
const tabAll = document.getElementById('tab-all');
const tabFav = document.getElementById('tab-fav');
const favCount = document.getElementById('fav-count');

// Здесь будет список всех покемонов
let allPokemon = [];

// Какая вкладка открыта: false = все, true = избранное
let onlyFavorites = false;

// Избранные покемоны (список имён). Достаём из памяти браузера,
// чтобы после перезагрузки страницы они не пропадали
let favorites = [];
try {
  favorites = JSON.parse(localStorage.getItem('favorites')) || [];
} catch (error) {
  favorites = [];
}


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
    updateList();
  } catch (error) {
    grid.innerHTML = 'Не удалось загрузить список покемонов.';
    console.error(error);
  }
}


// Выбирает нужных покемонов (по вкладке и поиску) и показывает их
function updateList() {
  const text = search.value.trim().toLowerCase();

  // Оставляем только тех, в чьём имени есть введённый текст
  let list = allPokemon.filter(pokemon => pokemon.name.includes(text));

  // Если открыта вкладка "Избранное", оставляем только избранных
  if (onlyFavorites) {
    list = list.filter(pokemon => favorites.includes(pokemon.name));
  }

  // Обновляем число на вкладке
  favCount.textContent = favorites.length;

  showCards(list);
}


// Добавляет покемона в избранное или убирает оттуда
function toggleFavorite(name) {
  if (favorites.includes(name)) {
    // Уже в избранном: оставляем всех, кроме него
    favorites = favorites.filter(item => item !== name);
  } else {
    // Ещё нет: добавляем в конец списка
    favorites.push(name);
  }

  // Сохраняем в память браузера
  try {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  } catch (error) {
    console.error(error);
  }

  updateList();
}


// Рисует карточки для переданного списка
function showCards(list) {
  grid.innerHTML = ''; // очищаем старые карточки

  // Если показывать нечего, пишем подсказку
  if (list.length === 0) {
    grid.innerHTML = onlyFavorites
      ? 'Пока ничего нет. Нажмите на сердечко у покемона, чтобы добавить его сюда.'
      : 'Ничего не найдено.';
    return;
  }

  for (const pokemon of list) {
    // url выглядит так: .../pokemon/25/
    // Делим его по "/" и берём предпоследний кусочек: это номер
    const id = pokemon.url.split('/').at(-2);

    // Этот покемон в избранном?
    const isFav = favorites.includes(pokemon.name);

    const card = document.createElement('div');
    card.className = 'card';

    // loading="lazy": картинка грузится, только когда до неё долистали
    // Сердечко: закрашенное, если в избранном, и пустое, если нет
    card.innerHTML = `
      <button class="heart ${isFav ? 'active' : ''}">${isFav ? '♥' : '♡'}</button>
      <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png" alt="${pokemon.name}" loading="lazy">
      <div>${pokemon.name}</div>
    `;

    // По клику на сердечко меняем избранное
    card.querySelector('.heart').addEventListener('click', event => {
      event.stopPropagation(); // чтобы не открылось окно с подробностями
      toggleFavorite(pokemon.name);
    });

    // По клику на остальную карточку открываем подробности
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
search.addEventListener('input', updateList);

// Переключение вкладок
tabAll.addEventListener('click', () => {
  onlyFavorites = false;
  tabAll.classList.add('active');
  tabFav.classList.remove('active');
  updateList();
});

tabFav.addEventListener('click', () => {
  onlyFavorites = true;
  tabFav.classList.add('active');
  tabAll.classList.remove('active');
  updateList();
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


// Запускаем загрузку при открытии страницы
loadList();
