// Answers generated only from catalogue facts, not invented reviews or test results.
module.exports=p=>{
 if(p.id.startsWith('tester-'))return [
  ['What is included in '+p.name+'?',p.id==='tester-pack-3'||p.id==='tester-pack-5'?'Choose your own 5ml fragrance atomisers using the selection on this product page; each atomiser contains 5ml.':'This discovery set contains 5ml fragrance atomisers. The included fragrance names are listed above.'],
  ['Who should choose a discovery set?','Discovery sets are useful for comparing scents on separate wears before choosing a full-size fragrance.'],
  ['Can I buy a full-size fragrance after trying the testers?','Yes. Explore the 50ml fragrance collection and choose the individual perfume you prefer.']
 ];
 return [
  ['What does '+p.name+' smell like?',p.name+' is a '+p.family.toLowerCase()+' fragrance. Its top notes are '+p.notes[0].toLowerCase()+', heart notes are '+p.notes[1].toLowerCase()+', and base notes are '+p.notes[2].toLowerCase()+'.'],
  ['When should I wear '+p.name+'?',p.occasions+'. Its character is described as '+p.personality.toLowerCase()+'. Test on your own skin to decide what suits your routine.'],
  ['How long does '+p.name+' last?','Fragrance longevity varies with skin, weather, application and storage. Try a 5ml tester before choosing a full-size bottle; no fixed number of hours is guaranteed.'],
  ['What size is '+p.name+' available in?',p.name+' is listed in '+p.size+' format. Explore our discovery sets if you want to compare smaller atomisers.']
 ];
};
