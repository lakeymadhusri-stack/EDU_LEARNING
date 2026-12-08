export const normalizeClassLevel = (value) => {
  const normalized = value
    ?.trim()
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ");

  if (!normalized) return "";

  const classMatch = normalized.match(/^(?:class\s*)?(\d+)(?:st|nd|rd|th)?$/);
  if (classMatch) return `class ${Number(classMatch[1])}`;

  const rangeMatch = normalized.match(/^(?:class\s*)?(\d+)\s*-\s*(\d+)$/);
  if (rangeMatch) {
    return `class ${Number(rangeMatch[1])}-${Number(rangeMatch[2])}`;
  }

  return normalized;
};

export const isClassLevelMatch = (
  storedClass,
  selectedClass,
  includeUnassigned = false
) => {
  const stored = normalizeClassLevel(storedClass);
  const selected = normalizeClassLevel(selectedClass);

  if (!stored) return includeUnassigned;
  if (!selected) return false;
  if (stored === selected) return true;

  const range = stored.match(/^class (\d+)-(\d+)$/);
  const selectedNumber = selected.match(/^class (\d+)$/);

  return Boolean(
    range &&
    selectedNumber &&
    Number(selectedNumber[1]) >= Number(range[1]) &&
    Number(selectedNumber[1]) <= Number(range[2])
  );
};

export const normalizeSubjectName = (subject) => {
  const trimmed = subject?.trim() || "";
  return ["math", "maths"].includes(trimmed.toLowerCase())
    ? "Mathematics"
    : trimmed;
};

export const getSubjectKey = (subject) =>
  normalizeSubjectName(subject).toLowerCase();
