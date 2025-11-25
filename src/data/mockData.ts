import { Donut } from '../types';

export const mockDonuts: Donut[] = [
  {
    id: '1',
    name: 'Dona Glaseada Clásica',
    description: 'Dona esponjosa recién horneada con glaseado blanco tradicional y toques de vainilla',
    price: 2.50,
    image: require('../../assets/images/donas/glaseada.webp'),
    category: 'clasica',
    rating: 4.5,
    calories: 250,
    ingredients: ['Harina premium', 'Azúcar', 'Glaseado blanco', 'Vainilla']
  },
  {
    id: '2',
    name: 'Dona de Chocolate Belga',
    description: 'Cubierta con delicioso chocolate belga 70% cacao y virutas de chocolate',
    price: 3.50,
    image: require('../../assets/images/donas/chocolate.webp'),
    category: 'chocolate',
    rating: 4.8,
    calories: 280,
    ingredients: ['Harina premium', 'Chocolate belga', 'Cacao', 'Virutas de chocolate']
  },
  {
    id: '3',
    name: 'Dona de Fresa Fresca',
    description: 'Glaseado rosa natural con auténtico sabor a fresa y relleno cremoso',
    price: 3.25,
    image: require('../../assets/images/donas/fresa.webp'),
    category: 'frutal',
    rating: 4.6,
    calories: 230,
    ingredients: ['Harina premium', 'Fresas naturales', 'Glaseado rosa', 'Crema de fresa']
  },
  {
    id: '4',
    name: 'Dona de Vainilla Francesa',
    description: 'Suave dona con glaseado de vainilla francesa y aroma natural de vainilla bourbon',
    price: 2.95,
    image: require('../../assets/images/donas/vainilla.webp'),
    category: 'clasica',
    rating: 4.4,
    calories: 240,
    ingredients: ['Harina premium', 'Vainilla bourbon', 'Glaseado transparente', 'Azúcar glass']
  },
  {
    id: '5',
    name: 'Dona de Maple y Bacon',
    description: 'Combinación única de glaseado de maple crujiente con tiras de bacon ahumado',
    price: 4.25,
    image: require('../../assets/images/donas/glaseada.webp'), 
    category: 'gourmet',
    rating: 4.7,
    calories: 320,
    ingredients: ['Harina premium', 'Sirope de maple', 'Bacon ahumado', 'Mantequilla']
  },
  {
    id: '6',
    name: 'Dona Rellena de Crema',
    description: 'Dona esponjosa rellena de suave crema pastelera y espolvoreada con azúcar glass',
    price: 3.75,
    image: require('../../assets/images/donas/chocolate.webp'), 
    category: 'cremosa',
    rating: 4.9,
    calories: 290,
    ingredients: ['Harina premium', 'Crema pastelera', 'Azúcar glass', 'Vainilla']
  },
  {
    id: '7',
    name: 'Dona de Canela y Azúcar',
    description: 'Clásica dona espolvoreada con mezcla de canela y azúcar, crujiente por fuera y suave por dentro',
    price: 2.25,
    image: require('../../assets/images/donas/fresa.webp'), 
    category: 'clasica',
    rating: 4.3,
    calories: 220,
    ingredients: ['Harina premium', 'Canela molida', 'Azúcar', 'Mantequilla']
  },
  {
    id: '8',
    name: 'Dona Vegana de Arándanos',
    description: 'Dona 100% vegana con arándanos frescos y glaseado de limón, sin productos animales',
    price: 3.95,
    image: require('../../assets/images/donas/vainilla.webp'), 
    category: 'vegana',
    rating: 4.5,
    calories: 200,
    ingredients: ['Harina de almendra', 'Arándanos', 'Linaza', 'Endulzante natural']
  }
];

export const categories = [
  { id: 'all', name: 'Todas', count: mockDonuts.length },
  { id: 'clasica', name: 'Clásicas', count: mockDonuts.filter(d => d.category === 'clasica').length },
  { id: 'chocolate', name: 'Chocolate', count: mockDonuts.filter(d => d.category === 'chocolate').length },
  { id: 'frutal', name: 'Frutales', count: mockDonuts.filter(d => d.category === 'frutal').length },
  { id: 'gourmet', name: 'Gourmet', count: mockDonuts.filter(d => d.category === 'gourmet').length },
  { id: 'cremosa', name: 'Cremosas', count: mockDonuts.filter(d => d.category === 'cremosa').length },
  { id: 'vegana', name: 'Veganas', count: mockDonuts.filter(d => d.category === 'vegana').length },
];


export const getDonutsByCategory = (categoryId: string) => {
  if (categoryId === 'all') return mockDonuts;
  return mockDonuts.filter(donut => donut.category === categoryId);
};


export const searchDonuts = (query: string) => {
  return mockDonuts.filter(donut => 
    donut.name.toLowerCase().includes(query.toLowerCase()) ||
    donut.description.toLowerCase().includes(query.toLowerCase()) ||
    donut.category.toLowerCase().includes(query.toLowerCase())
  );
};