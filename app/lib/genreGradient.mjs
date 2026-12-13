const gradients = [
  "linear-gradient(135deg, #7c2d12, #be185d)",
  "linear-gradient(135deg, #312e81, #6d28d9)",
  "linear-gradient(135deg, #065f46, #0e7490)",
  "linear-gradient(135deg, #1e3a8a, #701a75)",
  "linear-gradient(135deg, #7f1d1d, #a16207)",
  "linear-gradient(135deg, #3f6212, #115e59)",
  "linear-gradient(135deg, #6b21a8, #9d174d)",
  "linear-gradient(135deg, #0f172a, #155e75)",
]

export function genreGradient(name) {
  let hash = 0
  for (const character of name) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return gradients[hash % gradients.length]
}
