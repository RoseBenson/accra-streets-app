// Friendly characters. Names, jobs and lines are INVENTED for this game, not real people, and are FLAGGED for review.
export const CHARACTERS = [
  { id: "efua", name: "Maa Efua", job: "Shopper at Accra Mall", skin: "#8A5A3C", cloth: "#C8472B", wrap: "#F2B33D", hello: "Welcome! I am planning the week's shopping. Will you help me?" },
  { id: "kofi", name: "Kofi", job: "Trotro mate (the person who collects fares)", skin: "#6B4226", cloth: "#1E8B4C", wrap: "#1B1740", hello: "Hop in! Mind the step. We leave when the trotro is full." },
  { id: "adwoa", name: "Auntie Adwoa", job: "Trader at Makola Market", skin: "#7A4A2C", cloth: "#6B3FA0", wrap: "#C8472B", hello: "Come, come! The tomatoes are sweet today. How many heaps do you want?" },
  { id: "serwaa", name: "Maame Serwaa", job: "Storyteller", skin: "#5C3A21", cloth: "#2A6FA8", wrap: "#F2B33D", hello: "Sit down, little ones. Listen well, and I will tell you a story." },
  { id: "akua", name: "Nana Akua", job: "Weaver and bead seller", skin: "#8A5A3C", cloth: "#F2B33D", wrap: "#1E8B4C", hello: "Look at these strips of cloth. Every row has a pattern to find." },
  { id: "abena", name: "Auntie Abena", job: "Chop bar owner", skin: "#6B4226", cloth: "#C8472B", wrap: "#FFF6E3", hello: "The pot is hot and the table is ready. What would you like to eat?" },
  { id: "kwesi", name: "Brother Kwesi", job: "Mobile-money kiosk agent", skin: "#7A4A2C", cloth: "#1B1740", wrap: "#F2B33D", hello: "Welcome to the kiosk. We keep money safe and our PINs secret." },
  { id: "kojo", name: "Uncle Kojo", job: "Fisher at Jamestown harbour", skin: "#5C3A21", cloth: "#2A6FA8", wrap: "#F2B33D", hello: "The boats are in! Help me count the catch before the sun gets hot." },
  { id: "aba", name: "Madam Aba", job: "Class teacher", skin: "#7A4A2C", cloth: "#2A6FA8", wrap: "#C8472B", hello: "Good morning, class! Bring your pencils. Today we practise together." },
  { id: "yaw", name: "Coach Yaw", job: "Football coach", skin: "#5C3A21", cloth: "#1E8B4C", wrap: "#F2B33D", hello: "Line up, team! Count the goals with me, and we will read the table." },
  { id: "araba", name: "Sister Araba", job: "Seller at the beach stall", skin: "#8A5A3C", cloth: "#F2B33D", wrap: "#2A6FA8", hello: "The breeze is lovely today. Come and help me measure and share." },
  { id: "yaa", name: "Grandma Yaa", job: "Grandmother at the family home", skin: "#6B4226", cloth: "#6B3FA0", wrap: "#FFF6E3", hello: "Come in, my dear. The soup is on, and I need help with the sharing." },
];
export const characterById = (id) => CHARACTERS.find((c) => c.id === id);
export const AVATARS = [
  { id: "sun", name: "Sun", bg: "#F2B33D" }, { id: "palm", name: "Palm tree", bg: "#1E8B4C" }, { id: "boat", name: "Boat", bg: "#2A6FA8" }, { id: "drum", name: "Drum", bg: "#C8472B" },
  { id: "ball", name: "Football", bg: "#6B3FA0" }, { id: "star", name: "Star", bg: "#1B1740" }, { id: "bird", name: "Bird", bg: "#E57B2C" }, { id: "moon", name: "Moon", bg: "#3C3F8F" },
];
export const NICK_WORDS = ["Sunny", "Brave", "Quick", "Calm", "Bright", "Kind", "Happy", "Clever"];
export const NICK_THINGS = ["Drum", "Palm", "Boat", "Star", "Kite", "Parrot", "Mango", "Lion"];
