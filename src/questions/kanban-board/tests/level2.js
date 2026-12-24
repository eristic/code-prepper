const column = (name) => screen.getByRole('region', { name });
const card = (title) => screen.getByText(title).closest('li');
const inColumn = (name, title) => within(column(name)).queryByText(title);
const press = (title, button) => user.click(within(card(title)).getByRole('button', { name: button }));

async function addTask(title) {
  await user.type(screen.getByLabelText('New task'), title + '{Enter}');
}

test('"Move right" walks a card through the columns', async () => {
  render();
  await addTask('Review PR');
  await press('Review PR', 'Move right');
  expect(inColumn('In Progress', 'Review PR'), 'card should be in In Progress after one move').toBeInTheDocument();
  expect(inColumn('To Do', 'Review PR'), 'card should have left To Do').toBeNull();
  await press('Review PR', 'Move right');
  expect(inColumn('Done', 'Review PR'), 'card should be in Done after two moves').toBeInTheDocument();
});

test('"Move left" moves a card back', async () => {
  render();
  await addTask('Review PR');
  await press('Review PR', 'Move right');
  await press('Review PR', 'Move left');
  expect(inColumn('To Do', 'Review PR')).toBeInTheDocument();
  expect(inColumn('In Progress', 'Review PR')).toBeNull();
});

test('move buttons are disabled at the edges', async () => {
  render();
  await addTask('Review PR');
  expect(within(card('Review PR')).getByRole('button', { name: 'Move left' }), '"Move left" in To Do').toBeDisabled();
  expect(within(card('Review PR')).getByRole('button', { name: 'Move right' })).toBeEnabled();
  await press('Review PR', 'Move right');
  expect(within(card('Review PR')).getByRole('button', { name: 'Move left' })).toBeEnabled();
  await press('Review PR', 'Move right');
  expect(within(card('Review PR')).getByRole('button', { name: 'Move right' }), '"Move right" in Done').toBeDisabled();
});

test('moving one card leaves the others alone', async () => {
  render();
  await addTask('Alpha');
  await addTask('Beta');
  await press('Beta', 'Move right');
  expect(inColumn('To Do', 'Alpha')).toBeInTheDocument();
  expect(inColumn('In Progress', 'Beta')).toBeInTheDocument();
});

test('"Delete" removes only that card', async () => {
  render();
  await addTask('Alpha');
  await addTask('Beta');
  await press('Alpha', 'Delete');
  expect(screen.queryByText('Alpha')).toBeNull();
  expect(screen.getByText('Beta')).toBeInTheDocument();
});

test('"Edit" then "Save" renames a card', async () => {
  render();
  await addTask('Alpha');
  await press('Alpha', 'Edit');
  const input = screen.getByLabelText('Edit task');
  expect(input, 'the edit input should start with the current title').toHaveValue('Alpha');
  await user.clear(input);
  await user.type(input, '  Alpha v2 ');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Alpha v2'), 'the new title should be shown, trimmed').toBeInTheDocument();
  expect(screen.queryByLabelText('Edit task'), 'the edit input should close after saving').toBeNull();
});

test('"Cancel" and blank saves keep the old title', async () => {
  render();
  await addTask('Alpha');
  await press('Alpha', 'Edit');
  await user.clear(screen.getByLabelText('Edit task'));
  await user.type(screen.getByLabelText('Edit task'), 'Nope');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByText('Alpha'), 'Cancel should keep the old title').toBeInTheDocument();
  expect(screen.queryByLabelText('Edit task')).toBeNull();

  await press('Alpha', 'Edit');
  await user.clear(screen.getByLabelText('Edit task'));
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Alpha'), 'saving a blank title should keep the old one').toBeInTheDocument();
});
