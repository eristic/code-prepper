const column = (name) => screen.getByRole('region', { name });
const card = (title) => screen.getByText(title).closest('li');
const inColumn = (name, title) => within(column(name)).queryByText(title);
const press = (title, button) => user.click(within(card(title)).getByRole('button', { name: button }));
const undoButton = () => screen.getByRole('button', { name: 'Undo' });

async function addTask(title) {
  await user.type(screen.getByLabelText('New task'), title + '{Enter}');
}

test('the board is restored after a reload', async () => {
  const first = render();
  await addTask('Alpha');
  await addTask('Beta');
  await press('Beta', 'Move right');
  expect(localStorage.getItem('kanban-board'), 'save under the localStorage key "kanban-board"').toBeTruthy();
  first.unmount();
  render();
  expect(inColumn('To Do', 'Alpha'), 'Alpha should be back in To Do').toBeInTheDocument();
  expect(inColumn('In Progress', 'Beta'), 'Beta should be back in In Progress').toBeInTheDocument();
});

test('edits and deletes are saved too', async () => {
  const first = render();
  await addTask('Alpha');
  await addTask('Beta');
  await press('Alpha', 'Delete');
  await press('Beta', 'Edit');
  await user.clear(screen.getByLabelText('Edit task'));
  await user.type(screen.getByLabelText('Edit task'), 'Beta v2');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  first.unmount();
  render();
  expect(screen.queryByText('Alpha')).toBeNull();
  expect(screen.getByText('Beta v2')).toBeInTheDocument();
});

test('corrupt saved data gives an empty board instead of a crash', async () => {
  localStorage.setItem('kanban-board', '{not valid json');
  render();
  expect(column('To Do')).toBeInTheDocument();
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  await addTask('Still works');
  expect(inColumn('To Do', 'Still works')).toBeInTheDocument();
});

test('"Undo" is disabled until something changes', async () => {
  render();
  expect(undoButton()).toBeDisabled();
  await addTask('Alpha');
  expect(undoButton()).toBeEnabled();
  await user.click(undoButton());
  expect(screen.queryByText('Alpha'), 'undo should remove the card that was just added').toBeNull();
  expect(undoButton(), 'nothing left to undo').toBeDisabled();
});

test('"Undo" steps back through moves, edits and deletes', async () => {
  render();
  await addTask('Alpha');
  await press('Alpha', 'Move right');
  await press('Alpha', 'Edit');
  await user.clear(screen.getByLabelText('Edit task'));
  await user.type(screen.getByLabelText('Edit task'), 'Renamed');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await press('Renamed', 'Delete');

  await user.click(undoButton());
  expect(inColumn('In Progress', 'Renamed'), 'undo the delete').toBeInTheDocument();
  await user.click(undoButton());
  expect(inColumn('In Progress', 'Alpha'), 'undo the rename').toBeInTheDocument();
  await user.click(undoButton());
  expect(inColumn('To Do', 'Alpha'), 'undo the move').toBeInTheDocument();
  await user.click(undoButton());
  expect(screen.queryByText('Alpha'), 'undo the add').toBeNull();
});

test('a move blocked by the WIP limit is not an undo step', async () => {
  render();
  for (const title of ['One', 'Two', 'Three']) {
    await addTask(title);
    await press(title, 'Move right');
  }
  await addTask('Four');
  await press('Four', 'Move right');
  expect(screen.getByRole('alert')).toBeInTheDocument();
  await user.click(undoButton());
  expect(screen.queryByText('Four'), 'undo should revert adding "Four", the last real change').toBeNull();
  expect(inColumn('In Progress', 'Three')).toBeInTheDocument();
});

test('an undone change stays undone after a reload', async () => {
  const first = render();
  await addTask('Alpha');
  await addTask('Beta');
  await user.click(undoButton());
  first.unmount();
  render();
  expect(screen.getByText('Alpha')).toBeInTheDocument();
  expect(screen.queryByText('Beta')).toBeNull();
});
