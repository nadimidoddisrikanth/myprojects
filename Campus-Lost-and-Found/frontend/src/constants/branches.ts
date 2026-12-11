export interface BranchOption {
  code: string;
  name: string;
  label: string;
}

export interface BranchGroup {
  groupName: string;
  branches: BranchOption[];
}

export const VNR_BRANCH_GROUPS: BranchGroup[] = [
  {
    groupName: 'CSE & Allied Specializations',
    branches: [
      { code: 'CSE Core', name: 'Computer Science & Engineering (Core)', label: 'CSE Core - Computer Science & Engineering' },
      { code: 'CSD', name: 'Computer Science and Design', label: 'CSD - Computer Science and Design' },
      { code: 'CSM', name: 'CSE (Artificial Intelligence & Machine Learning)', label: 'CSM - CSE (AI & ML)' },
      { code: 'AIDS', name: 'Artificial Intelligence & Data Science', label: 'AIDS - AI & Data Science' },
      { code: 'CYS', name: 'CSE (Cyber Security)', label: 'CYS - CSE (Cyber Security)' },
      { code: 'CSBS', name: 'Computer Science & Business Systems', label: 'CSBS - Computer Science & Business Systems' },
      { code: 'RAI', name: 'Robotics and Artificial Intelligence', label: 'RAI - Robotics & AI' },
    ],
  },
  {
    groupName: 'Engineering & Technology Branches',
    branches: [
      { code: 'IT', name: 'Information Technology', label: 'IT - Information Technology' },
      { code: 'ECE', name: 'Electronics & Communication Engineering', label: 'ECE - Electronics & Communication' },
      { code: 'VLSI', name: 'ECE (VLSI Design & Technology)', label: 'VLSI - VLSI Design & Technology' },
      { code: 'MECH', name: 'Mechanical Engineering', label: 'MECH - Mechanical Engineering' },
      { code: 'CIVIL', name: 'Civil Engineering', label: 'CIVIL - Civil Engineering' },
      { code: 'AE', name: 'Automobile Engineering', label: 'AE - Automobile Engineering' },
      { code: 'BIOTECH', name: 'Biotechnology', label: 'BIOTECH - Biotechnology' },
    ],
  },
  {
    groupName: 'Campus Administration & Staff',
    branches: [
      { code: 'ADMIN', name: 'Campus IT & Administration', label: 'Campus IT & Administration' },
      { code: 'SECURITY', name: 'Student Welfare & Security Office', label: 'Student Welfare & Security' },
    ],
  },
];

// Flat list for easy lookup
export const ALL_VNR_BRANCHES = VNR_BRANCH_GROUPS.flatMap((g) => g.branches);
