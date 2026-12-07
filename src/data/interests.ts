export type Interest = { id: string; label: string }
export type InterestCategory = { title: string; interests: Interest[] }

export const interestCatalog: InterestCategory[] = [
  {
    title: 'Technology & Development',
    interests: [
      { id: 'python', label: 'Python' },
      { id: 'java', label: 'Java' },
      { id: 'c-cpp', label: 'C / C++' },
      { id: 'web-dev', label: 'Web Development' },
      { id: 'mobile-dev', label: 'Mobile Development' },
      { id: 'ai', label: 'Artificial Intelligence' },
      { id: 'ml', label: 'Machine Learning' },
      { id: 'data-science', label: 'Data Science' },
      { id: 'cybersecurity', label: 'Cybersecurity' },
      { id: 'cloud', label: 'Cloud Computing' },
      { id: 'ui-ux', label: 'UI/UX Design' },
    ],
  },
  {
    title: 'Engineering & Innovation',
    interests: [
      { id: 'robotics', label: 'Robotics' },
      { id: 'iot', label: 'Internet of Things' },
      { id: 'electronics', label: 'Electronics' },
      { id: 'embedded', label: 'Embedded Systems' },
      { id: 'automation', label: 'Automation' },
      { id: '3d-printing', label: '3D Printing' },
    ],
  },
  {
    title: 'Professional & Personal Skills',
    interests: [
      { id: 'leadership', label: 'Leadership' },
      { id: 'project-mgmt', label: 'Project Management' },
      { id: 'public-speaking', label: 'Public Speaking' },
      { id: 'teamwork', label: 'Teamwork' },
      { id: 'graphic-design', label: 'Graphic Design' },
      { id: 'content-creation', label: 'Content Creation' },
      { id: 'entrepreneurship', label: 'Entrepreneurship' },
      { id: 'research', label: 'Research' },
    ],
  },
  {
    title: 'Opportunities & Support',
    interests: [
      { id: 'mentorship', label: 'Mentorship' },
      { id: 'career-advice', label: 'Career Advice' },
      { id: 'internships', label: 'Internships' },
      { id: 'collaboration', label: 'Project Collaboration' },
      { id: 'workshops', label: 'Technical Workshops' },
      { id: 'networking', label: 'Networking' },
    ],
  },
]