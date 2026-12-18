import React from 'react';
import AnimatedCards from '../components/AnimatedCards';

const Home = () => {


  return (
    <div className="text-slate-900">
      <AnimatedCards limit={8} buttonLink="/invitations" />
    </div>
  );
};

export default Home;
