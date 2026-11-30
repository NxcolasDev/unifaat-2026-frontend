import { taskCreateApi } from "../api/taskCreateApi";
import { userSearchApi } from "../api/userSearchApi";
import { userSearchResultsRender } from "../render/userSearchResultsRender";
import tasksListRender from "../render/tasksListRender";
import type { User, UserSearchFilters } from "../types/api";

type TextField = Exclude<keyof UserSearchFilters, "is_active">;

export default function assignTaskModalListeners(idUser: number) {
  const modal = document.querySelector<HTMLElement>("#assign-task-modal")!;
  const search = document.querySelector<HTMLFormElement>("#assign-search-form")!;
  const field = document.querySelector<HTMLSelectElement>("#assign-search-field")!;
  const value = document.querySelector<HTMLInputElement>("#assign-search-value")!;
  const name = document.querySelector<HTMLInputElement>("#assign-task-name")!;
  const results = document.querySelector<HTMLElement>("#assign-search-results")!;
  const selection = document.querySelector<HTMLElement>("#assign-selected-user")!;
  const error = document.querySelector<HTMLElement>("#assign-task-error")!;
  const success = document.querySelector<HTMLElement>("#assign-task-success")!;
  const submit = document.querySelector<HTMLButtonElement>("#assign-task-submit")!;
  const cancel = document.querySelector<HTMLButtonElement>("#assign-task-cancel")!;
  let selected: User | null = null;
  let searchId = 0;
  let isCreating = false;

  function updateSubmit() {
    submit.disabled = isCreating || selected === null || !name.value.trim();
  }

  function choose(user: User) {
    selected = user;
    selection.textContent = `Atribuir para: ${user.name} (${user.email})`;
    updateSubmit();
  }

  async function handleSearch(event: SubmitEvent) {
    event.preventDefault();
    const query = value.value.trim();
    const id = ++searchId;
    results.replaceChildren();
    error.textContent = "";
    if (!query) {
      error.textContent = "Digite algo para buscar.";
      value.focus();
      return;
    }
    results.textContent = "Buscando...";
    const filters: UserSearchFilters = { [field.value as TextField]: query };
    try {
      const response = await userSearchApi(filters, 1, 10);
      if (id !== searchId) return;
      userSearchResultsRender(results, response.data, response.total, choose);
    } catch {
      if (id !== searchId) return;
      results.replaceChildren();
      error.textContent = "Não foi possível buscar usuários. Tente novamente.";
    }
  }

  async function handleCreate() {
    const user = selected;
    const taskName = name.value.trim();
    if (!user || !taskName || isCreating) return;
    isCreating = true;
    updateSubmit();
    error.textContent = "";
    try {
      await taskCreateApi(user.id, { name: taskName });
    } catch {
      error.textContent = "Não foi possível criar a tarefa. Tente novamente.";
      return;
    } finally {
      isCreating = false;
      updateSubmit();
    }
    cancel.click();
    success.textContent = `Tarefa criada para ${user.name}.`;
    if (user.id !== idUser) return;
    try {
      await tasksListRender(idUser);
    } catch {
      success.textContent += " Recarregue a página para atualizar a lista.";
    }
  }

  modal.addEventListener("shown.bs.modal", () => name.focus());
  modal.addEventListener("hide.bs.modal", event => {
    if (isCreating) event.preventDefault();
  });
  modal.addEventListener("hidden.bs.modal", () => {
    ++searchId;
    selected = null;
    search.reset();
    name.value = "";
    results.replaceChildren();
    selection.replaceChildren();
    error.replaceChildren();
    updateSubmit();
  });
  name.addEventListener("input", updateSubmit);
  search.addEventListener("submit", handleSearch);
  submit.addEventListener("click", handleCreate);
}
