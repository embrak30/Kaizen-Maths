/* Presentation bridge only. Authentication and tool permissions remain in the existing guard. */
(function(root){'use strict';if(new URLSearchParams(root.location.search).get('lessonEmbed')!=='1'||root.parent===root)return;document.body.classList.add('lesson-embedded');
const pause=()=>root.KaizenLessonExplorerBridge?.pause?.();
root.addEventListener('message',event=>{if(event.origin!==root.location.origin||event.source!==root.parent)return;if(event.data?.type==='kaizen:explorer-pause')pause();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.querySelector('.sidebar.open')&&typeof root.closeSidebar==='function'){event.preventDefault();root.closeSidebar();return;}if(event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();pause();root.parent.postMessage({type:'kaizen:explorer-close'},root.location.origin);}});
root.addEventListener('pagehide',pause);root.parent.postMessage({type:'kaizen:explorer-ready'},root.location.origin);
})(window);
