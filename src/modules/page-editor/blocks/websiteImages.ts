import logo from '../../../images/Dallas_logo.png'
import project0 from '../../../images/Al Habtoor city.jpg'
import project1 from '../../../images/Dubai Fountain project.jpg'
import project2 from '../../../images/Future museum.jpg'
import project3 from '../../../images/jumeirah park villas-project.jpg'
import project4 from '../../../images/jumeirah park villas-project (5).jpg'
import project5 from '../../../images/Palm Jumeirah.jpg'
import project6 from '../../../images/The Atlantis Royal.jpg'
import certificate0 from '../../certificates/images/ISO Certificate - DUBAI 2023.jpg'
import certificate1 from '../../certificates/images/ISO - OMAN 2023.jpg'
import careers from '../../career-opportunities/dallas_group_po_box.png'

// Stable references survive changes to build asset hashes.
const images: Record<string,string> = {logo,project0,project1,project2,project3,project4,project5,project6,certificate0,certificate1,careers}
export const imageSource = (key = '') => key.startsWith('original:') ? images[key.slice(9)] : key
