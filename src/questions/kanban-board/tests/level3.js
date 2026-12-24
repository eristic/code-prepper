const column = (name) => screen.getByRole('region', { name });
const card = (title) => screen.getByText(title).closest('li');
const inColumn = (name, title) => within(column(name)).queryByText(title);
const press = (title, button) => user.click(within(card(title)).getByRole('button', { name: button }));
const count = (name) => within(column(name)).getByTestId('count').textContent.trim();

async function addTask(title) {
  await user.type(screen.getByLabelText('New task'), title + '{Enter}');
}

async function fillInProgress() {
  for (const title of ['One', 'Two', 'Three']) {
    await addTask(title);
    await press(title, 'Move right');
  }
}

test('search filters cards in every column, ignoring case', async () => {
  render();
  await addTask('Fix login bug');
  await addTask('Write docs');
  await addTask('Login page copy');
  await press('Login page copy', 'Move right');
  await user.type(screen.getByLabelText('Search tasks'), 'LOGIN');
  expect(screen.getByText('Fix login bug')).toBeInTheDocument();
  expect(screen.getByText('Login page copy')).toBeInTheDocument();
  expect(screen.queryByText('Write docs'), '"Write docs" does not match "LOGIN"').toBeNull();
});

test('clearing the search shows every card again', async () => {
  render();
  await addTask('Fix login bug');
  await addTask('Write docs');
  await user.type(screen.getByLabelText('Search tasks'), 'docs');
  expect(screen.queryByText('Fix login bug')).toBeNull();
  await user.clear(screen.getByLabelText('Search tasks'));
  expect(screen.getByText('Fix login bug')).toBeInTheDocument();
  expect(screen.getByText('Write docs')).toBeInTheDocument();
});

test('each column shows how many cards it holds', async () => {
  render();
  expect(count('To Do')).toBe('0');
  await addTask('Alpha');
  await addTask('Beta');
  expect(count('To Do')).toBe('2');
  await press('Alpha', 'Move right');
  expect(count('To Do')).toBe('1');
  expect(count('In Progress')).toBe('1');
  expect(count('Done')).toBe('0');
});

test('counts ignore the search filter', async () => {
  render();
  await addTask('Alpha');
  await addTask('Beta');
  await user.type(screen.getByLabelText('Search tasks'), 'alp');
  expect(count('To Do'), 'the count is the column total, not the number of matches').toBe('2');
});

test('a fourth card cannot enter In Progress', async () => {
  render();
  expect(screen.queryByRole('alert'), 'no alert before anything goes wrong').toBeNull();
  await fillInProgress();
  await addTask('Four');
  await press('Four', 'Move right');
  expect(inColumn('To Do', 'Four'), 'the blocked card should stay in To Do').toBeInTheDocument();
  expect(count('In Progress')).toBe('3');
  expect(screen.getByRole('alert')).toHaveTextContent('WIP limit');
});

test('the limit also applies to cards coming back from Done', async () => {
  render();
  await addTask('Zero');
  await press('Zero', 'Move right');
  await press('Zero', 'Move right');
  await fillInProgress();
  await press('Zero', 'Move left');
  expect(inColumn('Done', 'Zero'), 'the blocked card should stay in Done').toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('WIP limit');
});

test('the alert goes away after the next successful change', async () => {
  render();
  await fillInProgress();
  await addTask('Four');
  await press('Four', 'Move right');
  expect(screen.getByRole('alert')).toBeInTheDocument();
  await press('One', 'Move right');
  expect(screen.queryByRole('alert'), 'the alert should clear once a change succeeds').toBeNull();
  await press('Four', 'Move right');
  expect(inColumn('In Progress', 'Four'), 'there is room again now').toBeInTheDocument();
});
