import React from 'react';

// Names set the way each project writes its own: Lovi on its flip board, Sportlight and Natal PPIM like their logos
export default function ProjectName({ project: { id, name } }) {
  if (id === 'lovi') {
    return (
      <>
        <span className="sr-only">{name}</span>
        <span className="flaps" aria-hidden="true">{[...name].map((letter, i) => <span key={i} style={{ '--i': i }}><b>{letter}</b></span>)}</span>
      </>
    );
  }
  const [, first, second, rest] = (id === 'spotlight' && name.match(/^(sport)(light)(.*)$/i)) || (id === 'natal-ppim' && name.match(/^()(natal)(.*)$/i)) || [];
  return second ? <>{first}<i>{second}</i>{rest}</> : name;
}
