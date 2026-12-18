'use strict'
// Couinaud segments I-VIII from TotalSegmentator liver_segments (Apache-2.0), fitted to each case's own liver mask.
// box: x, y, z, width, height, depth in the display grid. items: x, y, z, first and last axial slice.
const couinaud={
 ids:[120,121,122,123,124,125,126,127],
 names:[['Segment I','Segment I'],['Segment II','Segment II'],['Segment III','Segment III'],['Segment IV','Segment IV'],['Segment V','Segment V'],['Segment VI','Segment VI'],['Segment VII','Segment VII'],['Segment VIII','Segment VIII']],
 about:[['Lob caudat, între VCI și ligamentul venos','Caudate lobe, between the IVC and the ligamentum venosum'],['Lateral stâng, superior','Left lateral, superior'],['Lateral stâng, inferior','Left lateral, inferior'],['Medial stâng, între vena hepatică mijlocie și ligamentul falciform','Left medial, between the middle hepatic vein and the falciform ligament'],['Anterior drept, sub planul portal','Right anterior, below the portal plane'],['Posterior drept, sub planul portal','Right posterior, below the portal plane'],['Posterior drept, deasupra planului portal','Right posterior, above the portal plane'],['Anterior drept, deasupra planului portal','Right anterior, above the portal plane']],
 colors:['#f0a35e','#7fd38a','#5fb6f0','#f4d06a','#c792ea','#5fd6cf','#f28aa0','#a8a2fb'],
 s1380:{box:[53,71,292,121,97,124],hash:'9ca0fc9e7c602ee4a2aa2a2f3afb839f081aff63723d9113520a48a531f9f0a7',items:[[118,114,319,298,339],[133,92,301,293,327],[131,89,328,320,371],[106,86,324,294,357],[83,106,349,336,414],[79,138,347,333,392],[84,136,319,297,347],[81,103,337,295,348]]},
 amos0358:{box:[58,164,9,371,225,136],hash:'2b472190b1a95133750ed6ed4eaed3ebcdf6d99e1efcd49e3dea3582ebe0370e',items:[[220,271,51,25,78],[275,224,40,20,64],[273,221,62,53,91],[192,205,55,12,71],[112,245,83,67,143],[113,316,79,70,140],[130,326,57,11,81],[130,245,32,10,82]]}
}
