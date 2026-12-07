export function launchHref(id: string) {
  return "/launches/" + encodeURIComponent(id);
}

export function reportHref(slug: string) {
  return "/history/" + encodeURIComponent(slug);
}
