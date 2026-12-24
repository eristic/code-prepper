const input = () => screen.getByLabelText('Add skill');
const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
const option = (name) => screen.getAllByRole('option').find((o) => o.textContent === name);
const selected = () =>
  within(screen.getByRole('list', { name: 'Selected skills' })).queryAllByRole('listitem');
const counter = () => screen.getByTestId('counter').textContent.replace(/\s/g, '');

async function pick(typed, name) {
  await user.type(input(), typed);
  await user.click(option(name));
}

test('the matching part of each suggestion is wrapped in <mark>', async () => {
  render();
  await user.type(input(), 'SCR');
  const marks = screen.getAllByRole('option').map((o) => o.querySelector('mark')?.textContent);
  expect(marks, 'keep the original casing inside <mark>').toEqual(['Scr', 'Scr']);
  expect(options(), 'the full name must still read normally').toEqual(['JavaScript', 'TypeScript']);
});

test('a counter shows how many skills are selected out of five', async () => {
  render();
  expect(counter()).toBe('0/5');
  await pick('py', 'Python');
  await pick('rust', 'Rust');
  expect(counter()).toBe('2/5');
  await user.click(screen.getByRole('button', { name: 'Remove Rust' }));
  expect(counter()).toBe('1/5');
});

test('the input is disabled once five skills are selected', async () => {
  render();
  for (const [typed, name] of [['py', 'Python'], ['rust', 'Rust'], ['go', 'Go'], ['css', 'CSS'], ['html', 'HTML']]) {
    await pick(typed, name);
  }
  expect(counter()).toBe('5/5');
  expect(input()).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Remove Go' }));
  expect(input(), 'removing a tag makes room again').toBeEnabled();
});

test('a "Create" button offers text that is not a known skill', async () => {
  render();
  await user.type(input(), 'Elixir');
  await user.click(screen.getByRole('button', { name: 'Create "Elixir"' }));
  expect(selected()).toHaveLength(1);
  expect(selected()[0]).toHaveTextContent('Elixir');
  expect(input()).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Remove Elixir' })).toBeInTheDocument();
});

test('"Create" is offered alongside partial matches and trims the text', async () => {
  render();
  await user.type(input(), '  Type ');
  expect(options()).toEqual(['TypeScript']);
  await user.click(screen.getByRole('button', { name: 'Create "Type"' }));
  expect(selected()[0]).toHaveTextContent('Type');
});

test('"Create" is not offered for an existing skill or an empty input', async () => {
  render();
  expect(screen.queryByRole('button', { name: /^Create/ }), 'empty input').toBeNull();
  await user.type(input(), 'python');
  expect(screen.queryByRole('button', { name: /^Create/ }), '"python" is the known skill Python').toBeNull();
  await user.clear(input());
  await user.type(input(), 'Elixir');
  await user.click(screen.getByRole('button', { name: 'Create "Elixir"' }));
  await user.type(input(), 'elixir');
  expect(screen.queryByRole('button', { name: /^Create/ }), 'Elixir is already selected').toBeNull();
});
