export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatTime = (time) => time || '';

export const daysUntil = (date) => {
  const diff = new Date(date) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const eventTypeColors = {
  technical: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  cultural: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
  workshop: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  seminar: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  hackathon: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  sports: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
};

export const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  suspended: 'bg-gray-100 text-gray-700',
  completed: 'bg-blue-100 text-blue-700',
};

export const DEPARTMENTS = ['CSE', 'IT', 'AIDS', 'ECE', 'MECH', 'CIVIL', 'EEE', 'MBA', 'MCA'];
export const EVENT_TYPES = ['technical', 'cultural', 'workshop', 'seminar', 'hackathon', 'sports'];

export const truncate = (str, n = 80) => str?.length > n ? str.slice(0, n) + '...' : str;

export const getInitials = (name) => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
