const photo = (id) => `https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop`;

const META = {
  Music: { emoji: '🎸', color: '#4f46e5', tint: '#eef0ff', image: photo('1511379938547-c1f69419868d') },
  Conference: { emoji: '💼', color: '#0b74de', tint: '#e6f2ff', image: photo('1540575467063-178a50c2df87') },
  Comedy: { emoji: '🎤', color: '#e8590c', tint: '#fff0e3', image: photo('1585699324551-f6c309eedeca') },
  Sports: { emoji: '⚽', color: '#2f9e44', tint: '#e6f8ec', image: photo('1461896836934-ffe607ba8211') },
  Theatre: { emoji: '🎭', color: '#d6336c', tint: '#ffe6ef', image: photo('1503095396549-807759245b35') },
  Art: { emoji: '🎨', color: '#9c36b5', tint: '#f5e6fb', image: photo('1460661419201-fd4cecdf8a8b') },
  Food: { emoji: '🍔', color: '#f08c00', tint: '#fff4db', image: photo('1555939594-58d7cb561ad1') },
  Workshop: { emoji: '🛠️', color: '#0c8599', tint: '#e0f7fa', image: photo('1552664730-d307ca884978') },
};

const FALLBACK = { emoji: '🎟️', color: '#0b74de', tint: '#e6f2ff', image: null };

export const CATEGORIES = Object.keys(META);

export function getCategoryMeta(name) {
  return { name, ...(META[name] ?? FALLBACK) };
}
