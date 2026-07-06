export type DifficultyLevel = "Новичок" | "Средний" | "Опытный";
export type CuisineType = "Итальянская" | "Японская" | "Французская" | "Грузинская" | "Паназиатская" | "Русская";
export type BookingStatus = "Ожидает подтверждения" | "Подтверждена" | "Завершена" | "Отменена клиентом" | "Отменена студией";

export interface MasterClass {
  id: string;
  title: string;
  description: string;
  chef: string;
  chefRating: number;
  date: string;
  time: string;
  durationHours: number;
  difficulty: DifficultyLevel;
  cuisine: CuisineType;
  price: number;
  rentPrice: number;
  totalSeats: number;
  freeSeats: number;
  images: string[];
  ingredients: string[];
  address: string;
  isNew?: boolean;
  isHit?: boolean;
}

export interface Booking {
  id: string;
  classId: string;
  status: BookingStatus;
  equipment: "own" | "rent";
  permanentAllergies: string;
  tempAllergies: string;
  totalPrice: number;
  createdAt: string;
  cancellationReason?: string;
  chefRating?: number;
  classRating?: number;
  ratingComment?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  allergies: string;
  loyaltyStatus: "Обычный клиент" | "Постоянный клиент" | "VIP клиент";
  visitCount: number;
  totalSpent: number;
  memberSince: string;
}

export const CLASSES: MasterClass[] = [
  {
    id: "1",
    title: "Паста карбонара с беконом",
    description: "Освоим классический римский рецепт карбонары — с настоящим гуанчале, пекорино романо и только желтками. Никаких сливок! Раскроем секреты идеальной кремовой текстуры.",
    chef: "Андрей Соколов",
    chefRating: 4.9,
    date: "Сегодня",
    time: "19:00",
    durationHours: 2.5,
    difficulty: "Новичок",
    cuisine: "Итальянская",
    price: 3500,
    rentPrice: 500,
    totalSeats: 8,
    freeSeats: 3,
    images: [
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&h=500&fit=crop&auto=format",
    ],
    ingredients: ["Спагетти 400 г", "Гуанчале 150 г", "Яйца (желтки) 4 шт.", "Пекорино романо 80 г", "Чёрный перец"],
    address: "ул. Пречистенка, 12, студия 3",
    isHit: true,
  },
  {
    id: "2",
    title: "Суши и роллы с нуля",
    description: "Научимся готовить идеальный рис для суши, разделывать свежую рыбу и скручивать роллы как профессиональный ито-маэ. Попробуем маки, урамаки и нигири.",
    chef: "Виктор Ким",
    chefRating: 4.8,
    date: "Завтра",
    time: "12:00",
    durationHours: 3,
    difficulty: "Средний",
    cuisine: "Японская",
    price: 4200,
    rentPrice: 500,
    totalSeats: 6,
    freeSeats: 1,
    images: [
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&h=500&fit=crop&auto=format",
    ],
    ingredients: ["Рис для суши 300 г", "Лосось 200 г", "Тунец 150 г", "Нори 10 листов", "Рисовый уксус", "Авокадо"],
    address: "ул. Пречистенка, 12, студия 3",
    isNew: true,
  },
  {
    id: "3",
    title: "Хачапури по-аджарски",
    description: "Готовим аутентичное хачапури прямо в дровяной печи — с хрустящим бортиком, тянущимся сулугуни и яйцом. Узнаем про тесто на мацони и секреты аджарских пекарей.",
    chef: "Нино Берикашвили",
    chefRating: 4.7,
    date: "Сб, 6 июл",
    time: "11:00",
    durationHours: 3,
    difficulty: "Новичок",
    cuisine: "Грузинская",
    price: 2900,
    rentPrice: 500,
    totalSeats: 10,
    freeSeats: 6,
    images: [
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&h=500&fit=crop&auto=format",
    ],
    ingredients: ["Мука 500 г", "Мацони 200 г", "Сулугуни 300 г", "Яйца 4 шт.", "Масло сливочное", "Дрожжи"],
    address: "ул. Пречистенка, 12, студия 3",
    isNew: true,
  },
  {
    id: "4",
    title: "Crème brûlée и мильфёй",
    description: "Погружение во французскую кондитерскую классику. Кремовый крем-брюле с идеальной карамельной корочкой и слоёный мильфёй с кремом патисьер — настоящий Париж у вас дома.",
    chef: "Марина Дюбуа",
    chefRating: 5.0,
    date: "Сб, 6 июл",
    time: "15:00",
    durationHours: 2.5,
    difficulty: "Средний",
    cuisine: "Французская",
    price: 4500,
    rentPrice: 500,
    totalSeats: 8,
    freeSeats: 2,
    images: [
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1562440499-64c9a111f713?w=800&h=500&fit=crop&auto=format",
    ],
    ingredients: ["Сливки 35% 400 мл", "Желтки 5 шт.", "Сахар 120 г", "Ваниль", "Слоёное тесто", "Заварной крем"],
    address: "ул. Пречистенка, 12, студия 3",
    isHit: true,
  },
  {
    id: "5",
    title: "Рамен: бульон за 12 часов",
    description: "Настоящий тонкоцу-рамен с молочно-белым бульоном, варёным яйцом аджитама и чашу. Раскроем технику длительной варки и создадим глубокий умами за один день в студии.",
    chef: "Виктор Ким",
    chefRating: 4.8,
    date: "Вс, 7 июл",
    time: "10:00",
    durationHours: 4,
    difficulty: "Опытный",
    cuisine: "Паназиатская",
    price: 5500,
    rentPrice: 500,
    totalSeats: 6,
    freeSeats: 4,
    images: [
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&h=500&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1569419222622-7c43f81f25f4?w=800&h=500&fit=crop&auto=format",
    ],
    ingredients: ["Свиные кости 1 кг", "Чашу 200 мл", "Лапша рамен 400 г", "Яйца 6 шт.", "Имбирь", "Зелёный лук", "Нори"],
    address: "ул. Пречистенка, 12, студия 3",
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "b1",
    classId: "4",
    status: "Подтверждена",
    equipment: "rent",
    permanentAllergies: "",
    tempAllergies: "",
    totalPrice: 5000,
    createdAt: "2026-07-02T10:00:00",
  },
  {
    id: "b2",
    classId: "2",
    status: "Ожидает подтверждения",
    equipment: "own",
    permanentAllergies: "",
    tempAllergies: "Сегодня избегаю авокадо",
    totalPrice: 4200,
    createdAt: "2026-07-04T09:15:00",
  },
  {
    id: "b3",
    classId: "1",
    status: "Завершена",
    equipment: "own",
    permanentAllergies: "Лактоза",
    tempAllergies: "",
    totalPrice: 3500,
    createdAt: "2026-06-20T18:00:00",
    chefRating: 5,
    classRating: 4,
    ratingComment: "Андрей — прекрасный шеф, объяснял всё очень чётко. Блюдо получилось великолепным!",
  },
  {
    id: "b4",
    classId: "3",
    status: "Отменена студией",
    equipment: "own",
    permanentAllergies: "",
    tempAllergies: "",
    totalPrice: 2900,
    createdAt: "2026-06-10T10:00:00",
    cancellationReason: "Шеф заболел, класс перенесён на следующую неделю",
  },
];

export const INITIAL_PROFILE: UserProfile = {
  name: "Мария Петрова",
  phone: "+7 (916) 234-56-78",
  email: "maria.petrova@mail.ru",
  allergies: "Лактоза, орехи",
  loyaltyStatus: "Постоянный клиент",
  visitCount: 7,
  totalSpent: 28500,
  memberSince: "Январь 2025",
};
