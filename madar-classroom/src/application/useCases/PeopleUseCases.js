export function createPeopleUseCases(store) {
  return {
    invitePerson(course, { targetRole, name, email }) {
      const isTeacher = targetRole === 'teacher';
      const id = (isTeacher ? 't_' : 's_') + Date.now();
      if (isTeacher) {
        course.teachers.push({ id, name, email, primary: false });
      } else {
        course.students.push({ id, name, email });
        course.courseWork.forEach((cw) => {
          if (cw.type !== 'material') {
            cw.submissions[id] = {
              state: 'ASSIGNED',
              content: '',
              grade: null,
              feedback: '',
              submittedAt: null
            };
          }
        });
      }
      store.commit();
    },

    createStudentGroup(course, { name, memberIds }) {
      if (!course.studentGroups) course.studentGroups = [];
      course.studentGroups.push({
        id: 'grp_' + Date.now(),
        name,
        memberIds
      });
      store.commit();
    },

    deleteStudentGroup(course, groupId) {
      course.studentGroups = (course.studentGroups || []).filter((g) => g.id !== groupId);
      store.persist();
    }
  };
}
