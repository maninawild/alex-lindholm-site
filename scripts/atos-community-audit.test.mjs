import test from "node:test";
import assert from "node:assert/strict";
import { permittedCommunityIds, communityAccess, communityRecommendation, summarizeCommunitySample } from "../lib/alex-os/community-audit-model.ts";
test("never inspect private, excluded or malformed ids",()=>{
  assert.deepEqual(permittedCommunityIds(["-10001","-10002","123","@name","-10001","-99999999999999999"],["-10002"]),["-10001"]);
  assert.deepEqual(permittedCommunityIds([],[]),[]);
});
test("membership and group privacy determine reading eligibility, not available history",()=>{
  assert.equal(communityAccess("channel","member",false,false),"eligible");
  assert.equal(communityAccess("group","administrator",false,false),"eligible");
  assert.equal(communityAccess("group","member",false,false),"limited");
  assert.equal(communityAccess("supergroup","member",false,true),"eligible");
  assert.equal(communityAccess("channel","left",false,true),"not-member");
  assert.equal(communityAccess("group","restricted",false,true),"not-member");
  assert.equal(communityAccess("group","unknown",false,true),"unknown");
  assert.equal(communityAccess("unknown","member",false,true),"unknown");
});
test("no retained data or access does not mean inactive community",()=>{
  assert.match(communityRecommendation("eligible",0,0,0,0),/No inactivity conclusion/);
  assert.match(communityRecommendation("unknown",0,0,0,0),/do not infer inactivity/);
  assert.match(communityRecommendation("limited",20,20,10,5),/audit incomplete/);
  assert.match(communityRecommendation("eligible",5,5,3,1),/priority monitoring/);
  assert.match(communityRecommendation("eligible",5,5,0,0),/not enough evidence/);
});
test("sample opportunity statistics do not mistake other messages for matching",()=>{
  const stats=summarizeCommunitySample([{atos_opportunities:[{kind:"other",score:20}]},{atos_opportunities:{kind:"lead",score:70}},{atos_opportunities:[{kind:"partnership",score:60}]},{}]);
  assert.deepEqual(stats,{sampled:4,matched_sample:2,high_sample:1,kinds:{lead:1,partnership:1}});
});
