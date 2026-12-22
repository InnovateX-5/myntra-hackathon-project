export interface QuizQuestion { question: string; options: Array<{ label: string; styles: string[] }> }

export const quiz: QuizQuestion[] = [
  { question: "Pick your ideal Saturday.", options: [
    { label: "Sneaker drop, then street food", styles: ["Streetwear", "Grunge"] },
    { label: "Gallery visit and a quiet café", styles: ["Minimalist", "Quiet Luxury"] },
    { label: "Brunch at the club lawn", styles: ["Old Money", "Preppy"] },
    { label: "K-café hopping and photo booths", styles: ["Korean Fashion", "Y2K"] },
  ] },
  { question: "Which wardrobe would you borrow?", options: [
    { label: "Hoodies, cargos and caps", styles: ["Streetwear", "Athleisure"] },
    { label: "Linen shirts and tailored trousers", styles: ["Old Money", "Smart Casual"] },
    { label: "Thrifted denim and prints", styles: ["Vintage", "Indie"] },
    { label: "Clean basics in three colours", styles: ["Minimalist", "Korean Fashion"] },
  ] },
  { question: "Choose a colour story.", options: [
    { label: "Black, grey and one loud piece", styles: ["Streetwear", "Grunge"] },
    { label: "Ivory, camel and navy", styles: ["Old Money", "Quiet Luxury"] },
    { label: "Soft pastels", styles: ["Korean Fashion", "Y2K"] },
    { label: "Earthy rust and olive", styles: ["Indie", "Vintage"] },
  ] },
  { question: "Your go-to shoes?", options: [
    { label: "Chunky or retro sneakers", styles: ["Streetwear", "Sporty"] },
    { label: "Loafers", styles: ["Old Money", "Smart Casual"] },
    { label: "Plain white sneakers", styles: ["Minimalist", "Casual"] },
    { label: "Boots or heels with attitude", styles: ["Luxury Fashion", "Grunge"] },
  ] },
  { question: "What should your outfit say?", options: [
    { label: "I set the trend", styles: ["Streetwear", "Y2K"] },
    { label: "I don't need to try hard", styles: ["Quiet Luxury", "Minimalist"] },
    { label: "I mean business", styles: ["Smart Casual", "Business Casual"] },
    { label: "I'm easy to be around", styles: ["Korean Fashion", "Casual"] },
  ] },
];

export const profiles: Record<string, { title: string; about: string; colours: string[] }> = {
  Streetwear: { title: "Streetwear Enthusiast", about: "Roomy shapes, graphic pieces and sneakers that carry the look.", colours: ["black", "grey", "white"] },
  "Old Money": { title: "Old Money", about: "Tailoring, knit polos and leather that improves with age.", colours: ["beige", "navy", "brown"] },
  Minimalist: { title: "Minimalist", about: "Few colours, clean lines and nothing that doesn't earn its place.", colours: ["black", "white", "beige"] },
  "Smart Casual": { title: "Smart Casual", about: "Polished enough for work, easy enough for after.", colours: ["navy", "beige", "white"] },
  "Korean Fashion": { title: "Korean Aesthetic", about: "Soft colours, relaxed layers and tidy proportions.", colours: ["beige", "pink", "grey"] },
};

export function profileFor(style: string) {
  return profiles[style] ?? { title: style, about: `Your answers lean clearly towards ${style.toLowerCase()} dressing.`, colours: ["black", "beige", "brown"] };
}

export function quizResult(answers: number[]): string {
  const tally = new Map<string, number>();
  answers.forEach((choice, index) => {
    quiz[index]?.options[choice]?.styles.forEach((style, rank) => tally.set(style, (tally.get(style) ?? 0) + (rank === 0 ? 2 : 1)));
  });
  return [...tally].toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? "Casual";
}
