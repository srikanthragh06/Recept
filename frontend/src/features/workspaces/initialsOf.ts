// the first letters of the first two words, such as "AR"
export function initialsOf(name: string) {
    const firstTwoWords = name.trim().split(/\s+/).slice(0, 2);
    return firstTwoWords
        .map((word) => {
            return word[0];
        })
        .join("")
        .toUpperCase();
}
