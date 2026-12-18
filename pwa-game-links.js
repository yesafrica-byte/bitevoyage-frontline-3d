(()=>{'use strict';
 const c=window.BVFrontlinePWA;if(!c)return;
 const blog=document.getElementById('blogLink'),hub=document.getElementById('hubLink');
 if(blog)blog.href=c.blogURL+c.anchor;
 if(hub)hub.href=c.blogURL+c.hub;
})();
