const T = import.meta.glob("./yt/*.jpg", { eager: true, query: "?url", import: "default" });
export const thumb = (id) => T[`./yt/${id}.jpg`];
