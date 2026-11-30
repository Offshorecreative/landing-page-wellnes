'use strict';
const $ = s => document.querySelector(s);
const menu = $('#nav'), burger = $('#burger');
function toggleMenu(open) { menu.classList.toggle('open',open); burger.setAttribute('aria-expanded',String(open)); burger.setAttribute('aria-label',open?'Close menu':'Open menu'); }
burger.addEventListener('click',()=>toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const slides = [...document.querySelectorAll('.heroimg')];
const slideButtons = [...document.querySelectorAll('[data-slide]')];
const slideLabels=['Mindful moments','Movement & energy','Activewear stories'];
slideButtons.forEach((btn,index)=>btn.addEventListener('click',()=>{slides.forEach((slide,i)=>slide.classList.toggle('active',i===index));slideButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));$('#slideLabel').textContent=slideLabels[index]}));

const videoBase = 'https://raw.githubusercontent.com/Offshorecreative/wellnes-video/main/';
const projects = [
  {video: videoBase + 'Nu%20Human-1-(1).mp4', poster: 'assets/nu-human-01-poster.webp', category: 'Fitness & wellness film', title: 'Nu Human', description: 'A film from our Nu Human production. Explore the movement, people, and atmosphere captured by Offshore Creative.'},
  {video: videoBase + 'NuHuman%202%20(1).mp4', poster: 'assets/nu-human-02-poster.webp', category: 'Fitness & wellness film', title: 'Strength & Stillness', description: 'Strength training and mindful movement in one space. A film connecting the energy of the training floor with the calm of a yoga session.'},
  {video: videoBase + 'NuHuman%203%20(1).mp4', poster: 'assets/nu-human-03-poster.webp', category: 'Fitness & wellness film', title: 'The Training Space', description: 'A tour of the training environment, from the free weights and machines to the light-filled cardio area. Fitness interiors captured with atmosphere and detail.'},
  {video: videoBase + 'SPORTWEAR.mp4', poster: 'assets/activewear-film-poster.webp', category: 'Activewear film', title: 'Activewear in motion', description: 'An activewear production combining styling, movement, and personality. A closer look at our lifestyle content.'},
  {category: 'Fitness & wellness photography', title: 'Made to move', description: 'Four moments from the training floor: strength, mindful movement, coaching, and cardio. Browse the complete photo selection.', images: [
    {src: 'assets/wellness-coaching.webp', alt: 'A coach guiding an athlete through a strength exercise'},
    {src: 'assets/wellness-strength.webp', alt: 'An athlete lifting a dumbbell on an incline bench'},
    {src: 'assets/wellness-mindful.webp', alt: 'Participants seated on yoga mats in a sunlit studio'},
    {src: 'assets/wellness-movement.webp', alt: 'An athlete running on a treadmill beside large gym windows'}
  ]},
  {category: 'Activewear photography', title: 'Lifestyle in focus', description: 'Two studio portraits bringing people, styling, and activewear together. Browse both images from the shoot.', images: [
    {src: 'assets/wellness-activewear-group.webp', alt: 'Four models wearing black activewear in a light studio'},
    {src: 'assets/wellness-activewear-duo.webp', alt: 'Two models wearing white and gray activewear in a light studio'}
  ]},
  {video: videoBase + 'ATLAS.mp4', poster: 'assets/atlas-beach-house-poster.webp', category: 'Lifestyle film', title: 'Atlas Beach House', description: 'A day at Atlas Beach House, from the pool and shared tables to the atmosphere of the venue.'},
  {youtube: 'zIMa6UIY9kY', poster: 'assets/enter-the-atlas-poster.webp', category: 'Live fight event', title: 'Enter The Atlas', description: 'Enter The Atlas, a live fight event from Soma Fight Club.'},
  {video: videoBase + 'SOMA-171126-RECAP-SFS-16%20v1.mp4', poster: 'assets/soma-fight-club-poster.webp', category: 'Fight night recap', title: 'Soma Fight Club', description: 'A ringside recap of Soma Fight Club, capturing the fighters, their corners, and the energy of the event.'}
];
const viewer = $('#viewer');
const fullPhoto = $('#fullPhoto'), fullVideo = $('#fullVideo');
const galleryControls = $('#galleryControls');
const youtubeHolder = $('#youtubeHolder');
const soundButton = viewer.querySelector('.sound');
function syncSound() {
  soundButton.textContent = fullVideo.muted ? 'Sound on' : 'Mute';
  soundButton.setAttribute('aria-label', fullVideo.muted ? 'Turn sound on' : 'Mute sound');
}
soundButton.addEventListener('click', () => { fullVideo.muted = !fullVideo.muted; syncSound(); });
fullVideo.addEventListener('volumechange', syncSound);
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const previewVideos = [...document.querySelectorAll('.previewVideo')];
const visiblePreviews = new Set();
let lastProjectButton, currentProject, photoIndex = 0;

function syncPreviews() {
  previewVideos.forEach(video => {
    if (visiblePreviews.has(video) && !viewer.open && !document.hidden && !motionPreference.matches) {
      if (!video.getAttribute('src')) video.src = video.dataset.src;
      video.muted = true;
      video.play().catch(() => {});
    } else video.pause();
  });
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visiblePreviews.add(entry.target);
      else visiblePreviews.delete(entry.target);
    });
    syncPreviews();
  }, {threshold: 0.15});
  previewVideos.forEach(video => {
    observer.observe(video);
    video.addEventListener('play', () => {
      if (!visiblePreviews.has(video) || viewer.open || document.hidden || motionPreference.matches) video.pause();
    });
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    fullVideo.pause();
    youtubeHolder.querySelector('iframe')?.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), 'https://www.youtube.com');
  }
  syncPreviews();
});
motionPreference.addEventListener('change', syncPreviews);

function showPhoto(index) {
  if (!currentProject?.images) return;
  const photos = currentProject.images;
  photoIndex = (index + photos.length) % photos.length;
  fullPhoto.src = photos[photoIndex].src;
  fullPhoto.alt = photos[photoIndex].alt;
  $('#photoCount').textContent = `${photoIndex + 1} / ${photos.length}`;
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
  currentProject = projects[Number(button.dataset.project)];
  lastProjectButton = button;
  const p = currentProject;
  $('#category').textContent = p.category;
  $('#projectTitle').textContent = p.title;
  $('#projectDescription').textContent = p.description;
  $('#videoStatus').hidden = true;
  youtubeHolder.replaceChildren();
  youtubeHolder.hidden = !p.youtube;
  soundButton.hidden = !p.video;
  fullPhoto.hidden = !!(p.video || p.youtube);
  fullVideo.hidden = !p.video;
  galleryControls.hidden = !p.images;
  if (p.video) {
    fullVideo.poster = p.poster;
    fullVideo.src = p.video;
    fullVideo.setAttribute('aria-label', p.title);
    fullVideo.muted = true;
    syncSound();
  } else if (p.youtube) {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube.com/embed/${p.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    frame.title = p.title;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    youtubeHolder.append(frame);
  } else {
    showPhoto(0);
  }
  viewer.showModal();
  document.body.classList.add('modal-open');
  syncPreviews();
  if (p.video) fullVideo.play().catch(() => {
    if (!viewer.open || currentProject !== p) return;
    $('#videoStatus').textContent = 'Tap the play button to watch this video.';
    $('#videoStatus').hidden = false;
  });
}));
fullVideo.addEventListener('playing', () => { $('#videoStatus').hidden = true; });
fullVideo.addEventListener('error', () => {
  if (!viewer.open || !currentProject?.video) return;
  $('#videoStatus').textContent = 'The video could not load. Please close it and try again.';
  $('#videoStatus').hidden = false;
});
$('#previousPhoto').addEventListener('click', () => showPhoto(photoIndex - 1));
$('#nextPhoto').addEventListener('click', () => showPhoto(photoIndex + 1));
viewer.addEventListener('keydown', event => {
  if (!currentProject?.images) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  youtubeHolder.replaceChildren();
  youtubeHolder.hidden = true;
  soundButton.hidden = true;
  fullVideo.pause();
  fullVideo.removeAttribute('src');
  fullVideo.load();
  currentProject = null;
  document.body.classList.remove('modal-open');
  lastProjectButton?.focus({preventScroll: true});
  syncPreviews();
});
const sectors={
 spa:{title:'Let them feel the experience. Before they arrive.',text:'Bring the textures, rituals, and human care of your space into every touchpoint. Give future guests a reason to pause, explore, and book.',items:['Treatment films and therapist introductions','Atmospheric photography of your space','Seasonal offers and booking-focused landing pages'],cta:'Talk about your spa'},
 studio:{title:'More than a class. A place to belong.',text:'Show your teaching style, the energy in the room, and the people who make your studio unique. Help someone picture their very first session.',items:['Instructor portraits and class previews','Reels for classes, workshops, and studio life','Membership campaigns and clear class pages'],cta:'Talk about your studio'},
 retreat:{title:'Make the escape feel real.',text:'Tell the story of the whole stay: the setting, the daily rituals, the people, and the moments in between. Turn an itinerary into an experience worth exploring.',items:['Retreat films and destination photography','Host interviews and experience-led Reels','Launch campaigns and retreat landing pages'],cta:'Talk about your retreat'},
 fitness:{title:'Capture the energy. Build the community.',text:'Put real movement and human stories at the center. Introduce your coaches, your space, and the experience that keeps people coming back.',items:['Training, recovery, and facility showcases','Coach introductions and member stories','Membership campaigns and social content'],cta:'Talk about your fitness brand'},
 product:{title:'From daily ritual to lasting impression.',text:'Show how your product fits into everyday life. Combine thoughtful product imagery with clear stories about its purpose and use.',items:['Product photography and lifestyle films','How-to content and founder stories','Launch creative and e-commerce experiences'],cta:'Talk about your product'}
};
const tabs=[...document.querySelectorAll('[data-sector]')];
function setSector(tab){const s=sectors[tab.dataset.sector];tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1});$('#sectorPanel').setAttribute('aria-labelledby',tab.id);$('#sectorTitle').textContent=s.title;$('#sectorText').textContent=s.text;$('#sectorList').replaceChildren(...s.items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));$('#sectorCta').textContent=s.cta}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>setSector(tab));tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();setSector(tabs[n]);tabs[n].focus()})});
const form=$('#inquiry');
['name','brand'].forEach(name=>form.elements[name].addEventListener('input',()=>form.elements[name].setCustomValidity('')));
form.addEventListener('submit',e=>{e.preventDefault();for(const name of ['name','brand']){if(!form.elements[name].value.trim()){form.elements[name].setCustomValidity('Please fill in this field.');form.reportValidity();return}}
const data=new FormData(form);const rows=[['Name',data.get('name')],['Brand / business',data.get('brand')],['Instagram / website',data.get('profile')],['Services',data.getAll('service').join(', ')],['Ideal start date',data.get('date')],['Project details',data.get('details')]];
const message=['Hi Offshore Creative!','I’d like to discuss a wellness project.',...rows.filter(([,value])=>value?.trim()).map(([label,value])=>`${label}: ${value.trim()}`)].join('\n\n');
const url='https://wa.me/628113935959?text='+encodeURIComponent(message);window.open(url,'_blank','noopener,noreferrer');
const status=$('#formStatus');status.hidden=false;status.replaceChildren(document.createTextNode('Your brief is ready. '));const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Continue to WhatsApp';status.append(link);
});
