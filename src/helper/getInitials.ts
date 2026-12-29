export const getInitials = (name: string) => {
  const names = name.trim().split(" ");
  if (names.length === 0) return ""; // Handle empty string
  if (names.length === 1) return names[0].charAt(0).toUpperCase();
  return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
};


export function capitalizeEachWord(str: string): string {
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}
