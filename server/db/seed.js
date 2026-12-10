export function seedDatabase(db) {
  const count = db.prepare('SELECT COUNT(*) AS count FROM assignments').get().count
  if (count > 0) return

  const insert = db.prepare(`
    INSERT INTO assignments (title, class_name, due_date, description, completed)
    VALUES (@title, @className, @dueDate, @description, @completed)
  `)

  const sampleAssignments = [
    {
      title: 'Chapter 4 reading notes',
      className: 'History 101',
      dueDate: '2027-01-18',
      description: 'Write down the main ideas from the chapter.',
      completed: 0
    },
    {
      title: 'Statistics practice problems',
      className: 'Statistics',
      dueDate: '2027-01-20',
      description: 'Finish the assigned review questions.',
      completed: 0
    },
    {
      title: 'Science discussion post',
      className: 'Science',
      dueDate: '2027-01-14',
      description: 'Post the response and reply to a classmate.',
      completed: 1
    }
  ]

  const addSamples = db.transaction(items => items.forEach(item => insert.run(item)))
  addSamples(sampleAssignments)
}
