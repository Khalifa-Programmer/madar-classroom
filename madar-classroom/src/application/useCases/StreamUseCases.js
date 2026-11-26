export function createStreamUseCases(store) {
  return {
    postAnnouncement(course, { text, attachment, mode, targetVal, scheduledFor }) {
      let postAssignees = null;
      if (targetVal && targetVal.startsWith('GROUP:')) {
        const grp = (course.studentGroups || []).find((g) => g.id === targetVal.slice(6));
        if (grp) postAssignees = [...grp.memberIds];
      }
      const user = store.getActiveUser();
      course.announcements.unshift({
        id: 'a_' + Date.now(),
        status: mode || 'PUBLISHED',
        scheduledFor: mode === 'SCHEDULED' ? scheduledFor : null,
        assigneeIds: postAssignees,
        author: user.name,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        text,
        attachment: attachment || null,
        comments: []
      });
      store.persist();
    },

    publishAnnouncementNow(course, postId) {
      const post = course.announcements.find((x) => x.id === postId);
      if (!post) return;
      post.status = 'PUBLISHED';
      post.scheduledFor = null;
      post.date = new Date().toISOString().slice(0, 16).replace('T', ' ');
      store.persist();
    },

    addComment(course, postId, text) {
      const post = course.announcements.find((p) => p.id === postId);
      if (!post) return;
      const user = store.getActiveUser();
      post.comments.push({
        id: 'cm_' + Date.now(),
        author: user.name,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        text
      });
      store.persist();
    },

    toggleMeetVisibility(course) {
      course.meetVisible = course.meetVisible === false;
      store.persist();
    }
  };
}
