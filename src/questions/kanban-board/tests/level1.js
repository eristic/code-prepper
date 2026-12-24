const column = (name) => screen.getByRole('region', { name });
const titlesIn = (name) =>
  within(column(name)).queryAllByRole('listitem').map((li) => li.textContent);

async function addTask(title) {
  const input = screen.getByLabelText('New task');
  await user.clear(input);
  await user.type(input, title);
  await user.click(screen.getByRole('button', { name: 'Add' }));
}

test('shows the three columns with headings', async () => {
  render();
  for (const name of ['To Do', 'In Progress', 'Done']) {
    expect(within(column(name)).getByRole('heading', { name }), `column "${name}" needs an <h2>`).toBeInTheDocument();
  }
});

test('starts with an empty board and a "New task" form', async () => {
  render();
  expect(screen.queryAllByRole('listitem'), 'the board should start with no cards').toHaveLength(0);
  expect(screen.getByLabelText('New task')).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
});

test('adds a task to To Do', async () => {
  render();
  await addTask('Write spec');
  expect(within(column('To Do')).getByText('Write spec')).toBeInTheDocument();
  expect(within(column('To Do')).queryAllByRole('listitem'), 'To Do should hold one card').toHaveLength(1);
  expect(within(column('In Progress')).queryAllByRole('listitem')).toHaveLength(0);
  expect(within(column('Done')).queryAllByRole('listitem')).toHaveLength(0);
});

test('clears the input after adding', async () => {
  render();
  await addTask('Write spec');
  expect(screen.getByLabelText('New task')).toHaveValue('');
});

test('pressing Enter in the input adds the task', async () => {
  render();
  await user.type(screen.getByLabelText('New task'), 'Ship it{Enter}');
  expect(within(column('To Do')).getByText('Ship it')).toBeInTheDocument();
});

test('ignores blank titles and trims whitespace', async () => {
  render();
  await addTask('   ');
  expect(screen.queryAllByRole('listitem'), 'a whitespace-only title should not create a card').toHaveLength(0);
  await addTask('  Tidy up  ');
  expect(within(column('To Do')).getByText('Tidy up')).toBeInTheDocument();
});

test('keeps tasks in the order they were added', async () => {
  render();
  await addTask('First');
  await addTask('Second');
  await addTask('Third');
  const titles = titlesIn('To Do');
  expect(titles).toHaveLength(3);
  expect(titles[0]).toContain('First');
  expect(titles[1]).toContain('Second');
  expect(titles[2]).toContain('Third');
});
