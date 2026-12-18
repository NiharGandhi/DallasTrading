import type { Access, PayloadRequest } from 'payload'

type Actor = PayloadRequest['user']
export const isSuper = (user: Actor) => user?.collection === 'users' && user.role === 'super-admin'
export const isManager = (user: Actor) => isSuper(user) || (user?.collection === 'users' && user.role === 'admin')
export const managerOnly: Access = ({ req }) => isManager(req.user)
export const builtIns = ['home', 'about', 'management', 'certificates', 'our-products', 'our-projects', 'news', 'contact-us', 'career-opportunities']
