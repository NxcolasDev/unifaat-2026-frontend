import type { User } from "../types/api";

export function userSearchResultsRender(container: HTMLElement, users: User[], total: number, choose: (user: User) => void) {
  const summary = document.createElement("p");
  summary.textContent = total ? `${total} usuário(s) encontrado(s)` : "Nenhum usuário encontrado";
  container.replaceChildren(summary);

  for (const user of users) {
    const row = document.createElement("div");
    row.className = "d-flex align-items-center justify-content-between gap-3 border-bottom py-2";
    const profile = document.createElement("div");
    profile.textContent = [user.name, user.email, user.job_title, [user.city, user.state].filter(Boolean).join("/")].filter(Boolean).join(" · ");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-sm btn-outline-primary";
    button.textContent = "Escolher";
    button.setAttribute("aria-label", `Escolher ${user.name}`);
    button.addEventListener("click", () => choose(user));
    row.append(profile, button);
    container.append(row);
  }
}
