import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const failures=[];
function inspect(file){
 const source=fs.readFileSync(file,'utf8');
 if(source.split('\n').length>200)failures.push(`${file}: 超过200行`);
 if(file.endsWith('tokens.css'))return;
 if(/#[0-9a-f]{3,8}\b/i.test(source))failures.push(`${file}: 裸写色值`);
 if(/console\.log|!important|\.ant-/.test(source))failures.push(`${file}: 遗留调试或组件样式覆盖`);
 if(!/\.tsx?$/.test(file))return;
 const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 function visit(node){
  if(node.kind===ts.SyntaxKind.AnyKeyword)failures.push(`${file}: any类型`);
  if(ts.isFunctionLike(node)&&node.body){const start=ast.getLineAndCharacterOfPosition(node.getStart()).line,end=ast.getLineAndCharacterOfPosition(node.end).line;if(end-start+1>50)failures.push(`${file}: 函数超过50行 (${start+1})`);}
  ts.forEachChild(node,visit);
 }
 visit(ast);
}
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else if(/\.(tsx?|css)$/.test(file))inspect(file);}}
walk('src');
if(failures.length){process.stderr.write(failures.join('\n')+'\n');process.exitCode=1;}else process.stdout.write('规范静态检查通过\n');
