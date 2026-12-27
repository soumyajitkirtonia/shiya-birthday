/**
 * Central configuration for Shiya ji's 4-stage responsive birthday surprise.
 *
 * Stage 1: Pink Matrix Rain & Particle Countdown ("3" -> "2" -> "1" -> "Happy Birthday" + ♥)
 * Stage 2: Cute White Cat & Guitar Character Scene
 * Stage 3: Interactive 3D Flip-Book (20 curated unique photos, pure birthday wishes)
 * Stage 4: Dense Photo Heart Collage + Solid Cream Birthday Letter Card
 */

export const birthdayData = {
  recipientName: "Shiya ji",
  senderName: "Somo",

  // Stage 1: Exact particle countdown sequence
  countdownSequence: [
    { text: "3", duration: 1000 },
    { text: "2", duration: 1000 },
    { text: "1", duration: 1000 },
    { text: "Happy Birthday", withHeart: true, duration: 2400 },
  ],

  // 20 visually curated, deduplicated photos matching exact files inside public/images/
  // Harmoniously paired across 10 spreads (no duplicate poses or consecutive same outfits)
  photos: [
    // Spread 1: Golden warm indoor glow
    { id: 1, src: `${import.meta.env.BASE_URL}images/photo1.jpg` },
    { id: 2, src: `${import.meta.env.BASE_URL}images/photo2.jpg` },
    // Spread 2: Breezy blues & open fields
    { id: 3, src: `${import.meta.env.BASE_URL}images/photo3.jpg` },
    { id: 4, src: `${import.meta.env.BASE_URL}images/photo4.jpg` },
    // Spread 3: Blush curtains & graceful ivory
    { id: 5, src: `${import.meta.env.BASE_URL}images/photo5.jpg` },
    {
      id: 6,
      src: `${import.meta.env.BASE_URL}images/photo6.jpg`,
      pageCropClass: "object-[50%_82%] scale-[1.16] origin-[50%_78%]",
      thumbPosition: "50% 62%",
    },
    // Spread 4: Festive reds & sunlit greens
    { id: 7, src: `${import.meta.env.BASE_URL}images/photo7.jpg` },
    { id: 8, src: `${import.meta.env.BASE_URL}images/photo8.jpg` },
    // Spread 5: Soft lavender & sky-blue serenity
    { id: 9, src: `${import.meta.env.BASE_URL}images/photo9.jpg` },
    { id: 10, src: `${import.meta.env.BASE_URL}images/photo10.jpg` },
    // Spread 6: Emerald & warm teal contrast
    { id: 11, src: `${import.meta.env.BASE_URL}images/photo11.jpg` },
    { id: 12, src: `${import.meta.env.BASE_URL}images/photo12.jpg` },
    // Spread 7: Cream sarees & classical grace
    { id: 13, src: `${import.meta.env.BASE_URL}images/photo13.jpg` },
    { id: 14, src: `${import.meta.env.BASE_URL}images/photo14.jpg` },
    // Spread 8: Plum & vibrant purple hues
    { id: 15, src: `${import.meta.env.BASE_URL}images/photo15.jpg` },
    { id: 16, src: `${import.meta.env.BASE_URL}images/photo16.jpg` },
    // Spread 9: Dusk sky & lakeside blues
    { id: 17, src: `${import.meta.env.BASE_URL}images/photo17.jpg` },
    { id: 18, src: `${import.meta.env.BASE_URL}images/photo18.jpg` },
    // Spread 10: Misty waters & golden sunshine finale
    { id: 19, src: `${import.meta.env.BASE_URL}images/photo19.jpg` },
    { id: 20, src: `${import.meta.env.BASE_URL}images/photo20.jpg` },
  ],

  // Stage 3: 3D Flip-Book Cover & Pure Birthday Wish Messages (10 spreads)
  book: {
    coverTitle: "For Shiya ji",
    coverSubtitle: "A Little Birthday Book",
    tapHint: "Tap to open",
    initialBannerText: "Here's a little birthday surprise made just for you, Shiya ji ❤️",
    closingBannerText: "Wait for the final surprise... ✨",
    backCoverText: "Made with ❤️ by Somo",
    spreadMessages: [
      "Happy birthday Shiya ji ❤️",
      "Wishing you endless happiness, good health, and a year full of smiles ✨",
      "May every dream you quietly wish for come true this year 🌸",
      "Hope this new year brings you peace, success, and everything your heart desires 💫",
      "Stay blessed, keep smiling always, and have the happiest birthday ever 🎂",
      "May every morning bring you fresh joy, calm, and bright reasons to smile ☀️",
      "Wishing you boundless laughter, good luck, and strength in all you do 🌼",
      "May this special day wrap you in warmth, love, and pure happiness 💖",
      "Keep shining brightly and chasing every goal you hold close to your heart 🌟",
      "Once again, wishing you the happiest birthday and an amazing year ahead, Shiya ji! 🥳❤️",
    ],
  },

  // Stage 4: Solid Cream Birthday Letter Card
  letter: {
    salutation: "Dear Shiya ji,",
    paragraphs: [
      "Sabse pehle toh Happy Birthday! 🎂",
      "Socha normal \"Happy Birthday\" text bhejunga toh woh 2 minute mein baaki messages ke saath neeche chhup jayega. Isliye socha coder hoon toh coder jaise hi wish karta hoon — unique lagega (aur haan, thoda show-off bhi ho jaye). 😄",
      "Waise toh log kehte hain har kisi ke liye itna effort nahi lagaya jaata, par kuch log special hote hain jinke liye thodi si extra efforts toh banti hai. ✨",
      "Aaj ke din bilkul tension mat lena, bas full enjoy karna, cake thoda zyada khana, aur party kab de rahi ho woh zaroor bata dena! 🍕",
      "Wishing you a year full of good vibes, great days, and everything you wish for. Hamesha aise hi hasti-muskurati rehna — kyunki tumhari smile sach mein mood achha kar deti hai. 😊",
      "Aur haan, thank you meri itni bak-bak sunne ke liye aur mujhe jhelne ke liye! 😄",
      "Once again, Happy Birthday Shiya ji! 🎉",
    ],
    signature: "— Somo",
  },
};
