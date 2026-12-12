import { m } from 'framer-motion';
import { inViewOnce, rise } from '../utils/motion';

const YAW = { left: 0.07, right: -0.07 };

/*
 * One stop on the walk: a text card over the 3D scene.
 * `stop` sets where the camera stands while the card is on screen (see stage/walk.js).
 */
export default function Card({ side = 'left', stop, as = 'div', children, ...rest }) {
  const Component = m[as];

  return (
    <div className={`beat beat--${side}`} data-z={stop.z} data-mood={stop.mood} data-yaw={YAW[side]}>
      <Component
        className="card"
        variants={rise}
        initial="hidden"
        whileInView="visible"
        viewport={inViewOnce}
        {...rest}
      >
        {children}
      </Component>
    </div>
  );
}
